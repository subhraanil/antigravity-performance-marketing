import asyncio
import os
import json
import re
import urllib.parse
from playwright.async_api import async_playwright
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
model = genai.GenerativeModel('gemini-1.5-flash')

# Configuration
KEYWORDS = [
    # --- Category: High-Yield Super Booleans (Replaces 20+ individual strings) ---
    'Digital Marketing Specialist',
    'Digital Marketing Expert',
    'PPC Manager',
    'Google Ads Specialist',
    'Performance Marketing Specialist',
    'Performance Marketer'
    'Digital Marketing Freelancers',
    'Digital Marketing',
    'PPC specialist',
    'Google Ads Expert',
    'Paid Ads Manager'
    'Ads Specialist', 
    'Campaign Manager',
    'Lead generation',
]
OUTPUT_FILE = "linkedin_leads.json"
REPORT_FILE = "linkedin_report.html"

async def is_valid_lead(post_text):
    """Use Gemini to ultra-strictly verify if the post is an ACTUAL HIRING opportunity."""
    prompt = f"""
    STRICT VERIFICATION TASK: Analyze the intent of this LinkedIn post.
    
    Post Content: "{post_text}"
    
    You must distinguish between someone HIRING (client) and someone LOOKING (competitor/job seeker).
    
    Rules for a 'YES' (MUST meet ALL):
    1. INTENT: The author MUST be the one offering work/hiring. They are looking for a freelancer.
    2. LANGUAGE: Must be 100% English.
    3. TOPIC: Performance Marketing (Google Ads, Meta Ads, Facebook Ads, PPC, Media Buyer, Digital Marketer, Paid Media Freelancer, Google Ads Specialist, Google Ads Expert, Paid Ads Manager, performance marketing).
    4. LOCATION: Must be Remote or Freelance.
    
    Rules for a 'NO' (IMMEDIATE REJECTION):
    - REASON 1: Job Seekers. Posts like "I am looking for a job", "Open to new opportunities", "Hire me", "My portfolio".
    - REASON 2: Referrals for work. "My friend is looking for work", "Recommending this person".
    - REASON 3: Promotion. "We provide best ads services", "Grow your business with us" (Agency ads).
    - REASON 4: Non-English or bad translation.
    - REASON 5: Regions. Any mention of Pakistan, Bangladesh, or related cities (even if hiring).
    - REASON 6: Onsite/In-office, hybrid. Any mention of physical location without a clear "Remote" alternative.
    - REASON 7: #OpenToWork or similar hashtags/banners.
    
    Respond with ONLY 'YES' or 'NO'.
    """
    try:
        response = model.generate_content(prompt)
        text_lower = post_text.lower()
        is_yes = "YES" in response.text.upper()
        
        if is_yes:
            # Absolute guardrails for high-risk patterns
            forbidden_regions = ["pakistan", "bangladesh", "karachi", "lahore", "islamabad", "dhaka", "chittagong", "pk", "bd", "bangladeshi", "pakistani"]
            if any(r in text_lower for r in forbidden_regions): return False
            
            # Strict Intent Guardrail: Recheck for job-seeking vocabulary
            seeking_keywords = [
                "opentowork", "open to work", "looking for opportunity", "seeking a role",
                "hire me", "i am looking", "my resume", "my portfolio", "available for work",
                "looking for a job", "im looking", "i'm looking", "looking for new",
                "hiring me", "send me", "refer me", "one of my friends", "my friend is",
                "skilled professional available", "contact me for services", "work from office"
            ]
            if any(sk in text_lower for sk in seeking_keywords) and "?" not in text_lower:
                return False
                
            # If it's just a general "Marketing" post without Ads/PPC intent
            ads_intent = any(k in text_lower for k in ["ads", "ppc", "media buyer", "adwords", "performance marketing", "digital marketing", "paid media", "freelance ads", "google ads", "meta ads", "facebook ads"])
            if not ads_intent: return False

        return is_yes
    except Exception as e:
        # Ultra-Strict Fallback
        text = post_text.lower()
        
        # 1. Location/Region block
        forbidden = ["pakistan", "bangladesh", "karachi", "lahore", "islamabad", "dhaka", "chittagong", "pk", "bd"]
        if any(f in text for f in forbidden): return False
        
        # 2. OpenToWork / Seeking block (The most important check)
        seeking = [
            "opentowork", "open to work", "looking for work", "looking for job", 
            "hiring me", "my friend", "recommending", "available for", "seeking",
            "opportunity", "resume", "cv", "portfolio", "hire me"
        ]
        if any(s in text for s in seeking): return False
        
        # 3. Intent & Topic
        hiring_words = ["hiring", "looking for a", "need a", "recommendation for a", "pay", "contract"]
        topic_words = ["google ads", "meta ads", "facebook ads", "ppc", "media buyer", "digital marketing expert", "paid media freelancer", "google ads expert", "performance marketing"]
        
        has_hiring = any(h in text for h in hiring_words)
        has_topic = any(t in text for t in topic_words)
        is_english = all(ord(c) < 128 for c in post_text[:100])
        
        return has_hiring and has_topic and is_english

def extract_contact_info(text):
    """Extract email and phone number using regex."""
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    
    emails = re.findall(email_pattern, text)
    phones = re.findall(phone_pattern, text)
    
    return {
        "email": emails[0] if emails else "N/A",
        "phone": phones[0] if phones else "N/A"
    }

async def generate_personalized_message(post_text, author_name):
    """Generate a 1:1 message based on the post content."""
    prompt = f"""
    You are Subhranil, a Google and Meta Ads specialist. 
    A prospect named {author_name} posted: "{post_text}"
    
    Write a short, professional LinkedIn DM to {author_name}.
    - Start with "Hi {author_name},"
    - Mention exactly what they are looking for (e.g. "I saw you're looking for a Meta Ads freelancer").
    - Briefly state you can help with Google and Meta Ads remote services.
    - End with a call to action.
    - Keep it under 250 characters.
    """
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except:
        return f"Hi {author_name}, I saw your post looking for Google/Meta Ads help. I specialize in these areas and would love to discuss how I can assist you remotely. Are you open to a quick chat?"

async def run_bot():
    async with async_playwright() as p:
        user_data_dir = os.path.join(os.getcwd(), ".linkedin_profile")
        if not os.path.exists(user_data_dir):
            os.makedirs(user_data_dir)

        context = await p.chromium.launch_persistent_context(
            user_data_dir,
            headless=False,
            args=["--disable-blink-features=AutomationControlled"]
        )
        page = await context.new_page()
        
        print("Navigating to LinkedIn...")
        await page.goto("https://www.linkedin.com/feed/")
        
        if await page.query_selector("input#username"):
            print("Login required. Please log in manually in the opened browser...")
            try:
                # Wait up to 5 minutes for the user to log in and reach the feed
                await page.wait_for_selector(".feed-identity-module", timeout=300000)
                print("Login successful!")
            except:
                print("Login timeout or module not found. Checking if feed is visible...")
                if await page.query_selector(".feed-identity-module"):
                    print("Feed visible, continuing.")
                else:
                    return

        # Removed Accept connections logic as requested

        leads = []

        async def process_post(post_element, source_label):
            try:
                # Check if element is still attached
                if not await post_element.is_visible(): return
                
                post_text = await post_element.inner_text()
                if await is_valid_lead(post_text):
                    parent = await page.evaluate_handle("(node) => node.closest('.feed-shared-update-v2')", post_element)
                    if not parent: return
                else:
                    return

                # More robust author extraction
                author_element = await parent.query_selector(".update-components-actor__name, .update-components-actor__title")
                author_full_name = "LinkedIn User"
                if author_element:
                    raw_name = await author_element.inner_text()
                    # Clean up name (LinkedIn adds 'View profile' or extra spans sometimes)
                    author_full_name = raw_name.split("\n")[0].strip()
                
                first_name = author_full_name.split()[0].strip() if author_full_name != "LinkedIn User" else "there"
                
                # Second Level Verification: Visit Author Profile for Location
                is_forbidden_location = False
                author_profile_url = "N/A"
                try:
                    # Find profile link
                    profile_link_element = await parent.query_selector("a.update-components-actor__image, a.update-components-actor__name")
                    if profile_link_element:
                        author_profile_url = await profile_link_element.get_attribute("href")
                        if author_profile_url:
                            if not author_profile_url.startswith("http"):
                                author_profile_url = f"https://www.linkedin.com{author_profile_url}"
                            
                            # Navigate to profile in a new tab to avoid losing feed state
                            profile_page = await context.new_page()
                            print(f"Verifying profile location for {first_name}...")
                            await profile_page.goto(author_profile_url)
                            await profile_page.wait_for_timeout(3000)
                            
                            # Look for location element (usually top card)
                            location_element = await profile_page.query_selector(".text-body-small.inline.t-black--light.break-words")
                            if location_element:
                                location_text = await location_element.inner_text()
                                location_lower = location_text.lower()
                                if any(f in location_lower for f in ["pakistan", "bangladesh", "karachi", "lahore", "islamabad", "dhaka", "chittagong"]):
                                    print(f"Skipping {first_name} - Profile location is {location_text.strip()}")
                                    is_forbidden_location = True
                            await profile_page.close()
                except Exception as e:
                    print(f"Error checking profile location: {e}")

                if is_forbidden_location:
                    return

                # Final fallback for name
                display_name = author_full_name if author_full_name != "there" else "LinkedIn User"

                # Robust URL extraction: Target the data-urn or specific permalink classes
                post_url = "https://www.linkedin.com/feed/"
                try:
                    # Method 1: Get data-urn directly from the parent update container
                    data_urn = await page.evaluate("(node) => node.getAttribute('data-urn')", parent)
                    if data_urn and "activity:" in data_urn:
                        activity_id = data_urn.split("activity:")[1]
                        post_url = f"https://www.linkedin.com/feed/update/urn:li:activity:{activity_id}/"
                    else:
                        # Method 2: Look for the timestamp link (common permalink anchor)
                        link_element = await parent.query_selector("a.update-components-actor__subtext-link")
                        if not link_element:
                            link_element = await parent.query_selector("a[href*='/feed/update/'], a[href*='/posts/']")
                        
                        if link_element:
                            href = await link_element.get_attribute("href")
                            if href:
                                post_url = href if href.startswith("http") else f"https://www.linkedin.com{href}"
                except Exception as e:
                    print(f"Error extracting URL: {e}")

                print(f"Validated Lead from {display_name} | Location: OK | URL: {post_url}")
                message = await generate_personalized_message(post_text, first_name)
                
                contact_info = extract_contact_info(post_text)
                
                leads.append({
                    "keyword": source_label,
                    "author": display_name,
                    "author_url": author_profile_url,
                    "text": post_text[:250].replace('\n', ' '),
                    "url": post_url,
                    "message": message,
                    "email": contact_info["email"],
                    "phone": contact_info["phone"]
                })
                
                like_btn = await parent.query_selector("button:has-text('Like')")
                if like_btn:
                    if await like_btn.get_attribute("aria-pressed") == "false":
                        await like_btn.click()
                        print(f"Liked post from {display_name}")
            except Exception as e:
                print(f"Error processing post: {e}")

        # 1. Main Feed
        print("Scanning Home Feed deeper (10 scrolls)...")
        await page.goto("https://www.linkedin.com/feed/")
        await page.wait_for_timeout(3000)
        for _ in range(10): 
            await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            await page.wait_for_timeout(1500)
        
        feed_posts = await page.query_selector_all(".update-components-text")
        for post in feed_posts:
            await process_post(post, "Home Feed")

        # 2. Keyword Search
        for keyword in KEYWORDS:
            print(f"Searching: {keyword}")
            encoded_keyword = urllib.parse.quote(keyword)
            search_url = f"https://www.linkedin.com/search/results/content/?keywords={encoded_keyword}&origin=SWITCH_SEARCH_VERTICAL&sortBy=%22date_posted%22"
            await page.goto(search_url)
            await page.wait_for_timeout(4000)
            
            # Deeper search results
            for _ in range(3):
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                await page.wait_for_timeout(1500)

            search_posts = await page.query_selector_all(".update-components-text")
            for post in search_posts:
                await process_post(post, keyword)

        # Load existing leads to append
        existing_leads = []
        if os.path.exists(OUTPUT_FILE):
            try:
                with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
                    existing_leads = json.load(f)
            except:
                existing_leads = []

        # deduplicate based on URL
        existing_urls = {lead['url'] for lead in existing_leads}
        new_unique_leads = []
        for lead in leads:
            if lead['url'] not in existing_urls:
                from datetime import datetime
                lead['date_found'] = datetime.now().strftime("%Y-%m-%d %H:%M")
                new_unique_leads.append(lead)
                existing_urls.add(lead['url'])

        all_leads = new_unique_leads + existing_leads # New ones at top

        # Save cumulative results
        with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
            json.dump(all_leads, f, indent=4, ensure_ascii=False)
            
        lead_html_blocks = []
        for lead in all_leads:
            date_str = lead.get('date_found', 'Recently')
            
            # Fallback for old leads: link to the post if profile URL is missing
            author_link = lead.get('author_url')
            if not author_link or author_link == "N/A":
                author_link = lead.get('url', '#')

            # Clean text for compact view
            clean_text = lead['text'].replace('<', '&lt;').replace('>', '&gt;')
            
            block = f"""
            <div class="lead-card">
                <div class="card-header">
                    <a href="{author_link}" target="_blank" class="author-name">{lead['author']}</a>
                    <span class="date-badge">{date_str}</span>
                </div>
                
                <div class="contact-row">
                    <span>📧 {lead.get('email', 'N/A')}</span>
                    <span>📞 {lead.get('phone', 'N/A')}</span>
                </div>
                
                <div class="card-body" title="{clean_text}">
                    {clean_text}
                </div>
                
                <div class="card-footer">
                    <a href="{lead['url']}" target="_blank" class="view-btn">View Post ↗</a>
                </div>
            </div>
            """
            lead_html_blocks.append(block)

        html_content = f"""
        <html>
        <head>
            <title>Ads Lead Database</title>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: 'Inter', system-ui, sans-serif; background: #f0f2f5; color: #1c1e21; padding: 20px; margin: 0; }}
                .header {{ background: white; padding: 15px 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); position: sticky; top: 0; z-index: 100; margin-bottom: 20px; }}
                .container {{ max-width: 1400px; margin: 0 auto; }}
                h1 {{ color: #0a66c2; font-size: 20px; margin: 0; }}
                .controls {{ margin-top: 15px; display: flex; gap: 10px; }}
                input#search {{ padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; width: 300px; }}
                
                /* Dense Grid Layout */
                .leads-container {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 15px; margin-top: 20px; }}
                .lead-card {{ background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 12px; font-size: 13px; display: flex; flex-direction: column; height: 100%; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: all 0.2s; }}
                .lead-card:hover {{ border-color: #0a66c2; box-shadow: 0 4px 12px rgba(10,102,194,0.15); transform: translateY(-2px); }}
                
                .card-header {{ display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; border-bottom: 1px solid #f0f0f0; padding-bottom: 8px; }}
                .author-name {{ font-weight: 700; font-size: 14px; color: #191919; text-decoration: none; }}
                .author-name:hover {{ text-decoration: underline; color: #0a66c2; }}
                .date-badge {{ font-size: 11px; color: #666; background: #f3f3f3; padding: 2px 6px; border-radius: 4px; white-space: nowrap; }}
                
                .card-body {{ flex-grow: 1; margin-bottom: 10px; color: #444; line-height: 1.4; max-height: 80px; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; }}
                
                .contact-row {{ background: #f0f7ff; padding: 6px 10px; border-radius: 4px; font-size: 12px; color: #0a66c2; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }}
                .contact-row span {{ font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 48%; }}
                
                .card-footer {{ margin-top: auto; padding-top: 8px; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }}
                .view-btn {{ text-decoration: none; color: white; background: #0a66c2; padding: 4px 10px; border-radius: 15px; font-weight: 600; font-size: 11px; }}
                .view-btn:hover {{ background: #004182; }}
                
            </style>
            <script>
                function filterLeads() {{
                    const query = document.getElementById('search').value.toLowerCase();
                    const cards = document.querySelectorAll('.lead-card');
                    cards.forEach(card => {{
                        const text = card.innerText.toLowerCase();
                        card.style.display = text.includes(query) ? 'flex' : 'none';
                    }});
                }}
            </script>
        </head>
        <body>
            <div class="header">
                <div class="container">
                    <h1>🎯 LinkedIn Lead Database <span style="font-size: 14px; color: #666; font-weight: normal;">(Total: {len(all_leads)})</span></h1>
                    <div class="controls">
                        <input type="text" id="search" onkeyup="filterLeads()" placeholder="Search leads by name, phone, or content...">
                    </div>
                </div>
            </div>
            
            <div class="container">
                <div class="leads-container">
                    {"".join(lead_html_blocks) if all_leads else "<p>No matches found yet.</p>"}
                </div>
            </div>
        </body>
        </html>
        """
        with open(REPORT_FILE, "w", encoding="utf-8") as f:
            f.write(html_content)

        print(f"Workflow Complete! Found {len(new_unique_leads)} new leads. Total history: {len(all_leads)} leads.")
        await context.close()

if __name__ == "__main__":
    asyncio.run(run_bot())
