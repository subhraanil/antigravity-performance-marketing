"""Native Windows CLI for the Meta Marketing API (via facebook-business SDK)."""

import argparse
import json
import os
import sys

from facebook_business.adobjects.adaccount import AdAccount
from facebook_business.adobjects.campaign import Campaign
from facebook_business.adobjects.user import User
from facebook_business.api import FacebookAdsApi


def init_api(token_arg: str | None) -> str:
    """Initialize FacebookAdsApi from --token or META_ACCESS_TOKEN env var."""
    token = token_arg or os.environ.get("META_ACCESS_TOKEN", "").strip()
    if not token:
        print(
            "Error: Missing Meta access token. Pass --token or set META_ACCESS_TOKEN.",
            file=sys.stderr,
        )
        sys.exit(1)
    FacebookAdsApi.init(access_token=token)
    return token


def resolve_account_id(account_arg: str | None) -> str:
    """Normalize ad account ID to act_<id> format."""
    acct = (account_arg or os.environ.get("META_AD_ACCOUNT_ID", "")).strip()
    if not acct:
        print(
            "Error: Missing ad account ID. Pass --account or set META_AD_ACCOUNT_ID.",
            file=sys.stderr,
        )
        sys.exit(1)
    return acct if acct.startswith("act_") else f"act_{acct}"


def write_result(data, output_path: str | None) -> None:
    """Write JSON output to file or stdout."""
    if output_path:
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"Success! Wrote output to: {output_path}")
    else:
        print(json.dumps(data, indent=2, ensure_ascii=False))


def cmd_accounts(args: argparse.Namespace) -> None:
    init_api(args.token)
    me = User(fbid="me")
    fields = ["id", "name", "currency", "account_status", "amount_spent"]
    rows = [dict(a) for a in me.get_ad_accounts(fields=fields, params={"limit": args.limit})]
    write_result({"accounts": rows, "count": len(rows)}, args.output)


def cmd_campaigns(args: argparse.Namespace) -> None:
    init_api(args.token)
    acct = AdAccount(resolve_account_id(args.account))
    fields = [
        Campaign.Field.id,
        Campaign.Field.name,
        Campaign.Field.status,
        Campaign.Field.effective_status,
        Campaign.Field.objective,
        Campaign.Field.daily_budget,
        Campaign.Field.lifetime_budget,
    ]
    rows = [dict(c) for c in acct.get_campaigns(fields=fields, params={"limit": args.limit})]
    write_result({"campaigns": rows, "count": len(rows)}, args.output)


def cmd_insights(args: argparse.Namespace) -> None:
    init_api(args.token)
    acct = AdAccount(resolve_account_id(args.account))
    fields = [
        "campaign_id",
        "campaign_name",
        "adset_name",
        "spend",
        "impressions",
        "reach",
        "clicks",
        "ctr",
        "cpc",
        "cpm",
        "actions",
        "cost_per_action_type",
    ]
    params: dict = {"level": args.level, "limit": args.limit}
    if args.since and args.until:
        params["time_range"] = {"since": args.since, "until": args.until}
    else:
        params["date_preset"] = args.date_preset
    rows = [dict(r) for r in acct.get_insights(fields=fields, params=params)]
    write_result({"insights": rows, "count": len(rows)}, args.output)


def cmd_create_campaign(args: argparse.Namespace) -> None:
    """Create a campaign strictly in PAUSED status per safety creation gate."""
    init_api(args.token)
    acct = AdAccount(resolve_account_id(args.account))
    params = {
        Campaign.Field.name: args.name,
        Campaign.Field.objective: args.objective,
        Campaign.Field.status: Campaign.Status.paused,
        Campaign.Field.special_ad_categories: args.special_ad_categories or [],
    }
    if args.daily_budget:
        params[Campaign.Field.daily_budget] = args.daily_budget
    res = acct.create_campaign(params=params)
    write_result({"created": dict(res), "status": "PAUSED"}, args.output)


def main() -> None:
    parser = argparse.ArgumentParser(description="Native Windows Meta Ads CLI (facebook-business SDK)")
    parser.add_argument("--token", help="Meta access token (defaults to META_ACCESS_TOKEN env var)")
    sub = parser.add_subparsers(dest="command", required=True)

    p_acc = sub.add_parser("accounts", help="List accessible Meta ad accounts")
    p_acc.add_argument("--limit", type=int, default=50, help="Max accounts to fetch")
    p_acc.add_argument("--output", help="Optional JSON output path")
    p_acc.set_defaults(func=cmd_accounts)

    p_cmp = sub.add_parser("campaigns", help="List campaigns for an ad account")
    p_cmp.add_argument("--account", help="Ad account ID (act_... or numeric)")
    p_cmp.add_argument("--limit", type=int, default=100, help="Max campaigns to fetch")
    p_cmp.add_argument("--output", help="Optional JSON output path")
    p_cmp.set_defaults(func=cmd_campaigns)

    p_ins = sub.add_parser("insights", help="Fetch Meta Ads insights")
    p_ins.add_argument("--account", help="Ad account ID (act_... or numeric)")
    p_ins.add_argument("--level", choices=["account", "campaign", "adset", "ad"], default="campaign")
    p_ins.add_argument("--date-preset", default="last_30d", help="Meta date_preset (default: last_30d)")
    p_ins.add_argument("--since", help="Start date YYYY-MM-DD (requires --until)")
    p_ins.add_argument("--until", help="End date YYYY-MM-DD (requires --since)")
    p_ins.add_argument("--limit", type=int, default=100)
    p_ins.add_argument("--output", help="Optional JSON output path")
    p_ins.set_defaults(func=cmd_insights)

    p_new = sub.add_parser("create-campaign", help="Create a new campaign (always PAUSED)")
    p_new.add_argument("--account", help="Ad account ID (act_... or numeric)")
    p_new.add_argument("--name", required=True, help="Campaign name")
    p_new.add_argument("--objective", required=True, help="Meta objective (e.g., OUTCOME_LEADS, OUTCOME_SALES)")
    p_new.add_argument("--daily-budget", type=int, help="Daily budget in minor currency units (e.g., paise/cents)")
    p_new.add_argument("--special-ad-categories", nargs="*", default=[], help="Special ad categories if any")
    p_new.add_argument("--output", help="Optional JSON output path")
    p_new.set_defaults(func=cmd_create_campaign)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
