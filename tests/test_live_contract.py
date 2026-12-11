"""Tests that the live contract is reachable.

These are skipped unless a deployed address is supplied, so a clean clone
stays green. They never fall back to stored demo data: either the contract is
configured and the reads succeed, or the test does not run.

Environment:
    CONTRACT_ADDRESS   deployed claim verifier address
    GENLAYER_NETWORK   studionet | studio-devnet | localnet (default studionet)
    LIVE_CASE_ID       optional case id to read in detail
"""

import json
import os
import subprocess
import sys

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADDRESS = os.environ.get("CONTRACT_ADDRESS", "").strip()
NETWORK = os.environ.get("GENLAYER_NETWORK", "studionet").strip() or "studionet"

pytestmark = pytest.mark.skipif(
    ADDRESS == "",
    reason="set CONTRACT_ADDRESS to exercise a deployed contract",
)


def run_reader(extra):
    command = [
        "node",
        os.path.join(ROOT, "scripts", "read_case.mjs"),
        "--network",
        NETWORK,
        "--address",
        ADDRESS,
    ] + extra
    completed = subprocess.run(
        command, cwd=ROOT, capture_output=True, text=True, timeout=180
    )
    assert completed.returncode == 0, completed.stderr[-2000:]
    return json.loads(completed.stdout)


def test_live_contract_answers_contract_info():
    payload = run_reader(["--info"])
    assert payload["network"] == NETWORK
    assert payload["address"].lower() == ADDRESS.lower()
    assert payload["info"]["bundle"] == "cv-evidence-v1"
    assert payload["info"]["version"]


def test_live_contract_lists_case_ids():
    payload = run_reader(["--list"])
    assert isinstance(payload["caseIds"], list)
    for case_id in payload["caseIds"]:
        assert isinstance(case_id, str)
        assert case_id


def test_live_case_reads_when_requested():
    case_id = os.environ.get("LIVE_CASE_ID", "").strip()
    if case_id == "":
        pytest.skip("set LIVE_CASE_ID to read a specific case")
    payload = run_reader(["--case", case_id])
    record = payload["case"]
    assert record["claim"]
    assert record["status"] in {"REGISTERED", "PENDING", "VERIFIED", "REVOKED"}
    if payload.get("verdict"):
        assert payload["verdict"]["verdict"] in {
            "SUPPORTS",
            "CONTRADICTS",
            "MIXED",
            "UNKNOWN",
        }


def test_reader_refuses_an_unknown_network():
    completed = subprocess.run(
        [
            "node",
            os.path.join(ROOT, "scripts", "read_case.mjs"),
            "--network",
            "does-not-exist",
            "--address",
            ADDRESS,
            "--info",
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert completed.returncode != 0
    assert "network" in (completed.stderr + completed.stdout).lower()
