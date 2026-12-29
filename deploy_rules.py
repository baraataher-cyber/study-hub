#!/usr/bin/env python3
"""Publish firestore.rules to the study-hub-batch project.

The Firebase console in this account only shows the rules version history, so the
ruleset is uploaded through the Rules API with the Cloud Shell's own credentials:

    python3 deploy_rules.py            # publish the repo's firestore.rules
    RULES_URL=... python3 deploy_rules.py

Creating the ruleset validates the syntax; the release patch is what makes it live.
No secrets are stored here: the token comes from `gcloud auth print-access-token`.
"""
import json
import os
import subprocess
import urllib.request

PROJECT = "study-hub-batch"
RELEASE = "cloud.firestore"
# raw.githubusercontent keeps serving the previous commit for a few minutes, so the
# rules are read through the contents API, which has no such cache.
SRC = os.environ.get(
    "RULES_URL",
    "https://api.github.com/repos/baraataher-cyber/study-hub/contents/firestore.rules",
)


def token():
    return subprocess.check_output(["gcloud", "auth", "print-access-token"]).decode().strip()


def call(url, body, method=None):
    req = urllib.request.Request(
        url,
        data=body,
        method=method,
        headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"},
    )
    return json.load(urllib.request.urlopen(req))


def main():
    req = urllib.request.Request(SRC, headers={"Accept": "application/vnd.github.raw"})
    content = urllib.request.urlopen(req).read().decode("utf-8")
    print("source", SRC, len(content), "chars")
    ruleset = call(
        "https://firebaserules.googleapis.com/v1/projects/%s/rulesets" % PROJECT,
        json.dumps({"source": {"files": [{"name": "firestore.rules", "content": content}]}}).encode(),
    )
    print("ruleset", ruleset["name"])
    release = call(
        "https://firebaserules.googleapis.com/v1/projects/%s/releases/%s" % (PROJECT, RELEASE),
        json.dumps({"release": {"name": "projects/%s/releases/%s" % (PROJECT, RELEASE),
                                "rulesetName": ruleset["name"]}}).encode(),
        method="PATCH",
    )
    print("release", release.get("name"), "->", release.get("rulesetName"))


if __name__ == "__main__":
    main()
