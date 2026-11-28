# Foreign-topic PDF cache (pilot)

This is opt-in; without configuration the existing reader remains the fallback.
The server only accepts a direct PDF URL recorded in a published topic's
`source` or `exam_pdf` files. By default, it requires an approved host. A stable
hash of the URL is used as the Appwrite file ID. A
MongoDB lease prevents simultaneous transfers for the same file; if an execution
times out, the lease is retained for up to 16 minutes (the maximum 900-second
Appwrite execution plus margin) before another transfer can be started.

## Deployment order

1. Revoke exposed GitHub/Appwrite credentials. Do not put credentials in source,
   browser code, logs, or chat. Remove `Any` from the function execute access and
   remove public bucket read access; also check individual file permissions.
2. On the function (Node 24, entrypoint `src/main.js`), configure `BUCKET_ID`,
   `APPWRITE_ENDPOINT`, a dedicated `APPWRITE_API_KEY` with `files.read` and
   `files.write`, and an explicit `ALLOWED_HOSTS` list. Generate a long random
   `TRANSFER_SHARED_SECRET` (at least 32 characters) and set it as a secret
   function variable. The function rejects requests without it. Deploy the
   updated worker only after configuring the secret.
3. Create a separate server API key in the friend's project with `files.read`
   and `execution.write`. Configure the website's Appwrite Sites server runtime
   variables (never `NEXT_PUBLIC_`):

   ```text
   TOPIC_PDF_CACHE_ENABLED=false
   TOPIC_PDF_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
   TOPIC_PDF_APPWRITE_PROJECT=<project-id>
   TOPIC_PDF_APPWRITE_BUCKET=<bucket-id>
   TOPIC_PDF_APPWRITE_FUNCTION=<function-id>
   TOPIC_PDF_APPWRITE_KEY=<site-server-api-key>
   TOPIC_PDF_TRANSFER_SECRET=<same-secret-as-the-function>
   ```

4. Deploy the website with the feature still disabled. Verify the original
   reader and access controls. Only then set `TOPIC_PDF_CACHE_ENABLED=true`
   and redeploy/apply the runtime variables as required by Appwrite.
5. Pilot one small published foreign topic with an approved *direct* official
   PDF source. Confirm the first request saves the expected file, the second
   request reuses it, simultaneous requests do not duplicate the download, and
   blocked guests cannot read it through the site or public storage URLs. Test
   byte-range handling and the mobile reader on the actual deployment. Existing
   test-001 is not reused because its ID is not the source hash.

## Limitations

The first request waits for transfer (up to the execution timeout), not a
streaming background job. Other simultaneous requests fall back to the existing
source. Transfers require a matching host in both the site allowlist and worker
`ALLOWED_HOSTS`. Redirects are checked by the updated worker; IPv6-only hosts are not transferred;
failed cached attempts fall back to the existing source where possible. The
worker buffers entire PDFs, with a hard maximum of 100 MiB, so memory and
execution timeout should be tested with a few representative files. This is not
a bulk migration or an independent backup. Do not enable until the security,
permissions, source rights, deployment and end-to-end tests are verified.

## Public-host opt-in

The additional host mode is off by default. Before enabling, rotate exposed
keys and the transfer secret, restrict execution and storage access, and add
provider-level egress limits and quotas. Enable `ALLOW_PUBLIC_HOSTS=true` in
the updated Function and deploy it, then set
`TOPIC_PDF_ALLOW_PUBLIC_HOSTS=true` on the site and redeploy. Only the worker
fetches newly supported hosts: the site's direct proxy remains allowlisted.
The worker requires HTTPS, rejects literal IPs and local hostnames, resolves
and pins a public IPv4 address per hop, validates up to three redirects, and
checks size and PDF signature. These controls do not make an unrestricted
fetcher risk-free, and a public address can still expose a sensitive service;
independent network egress controls and a trusted caller remain essential.
Sources can block downloads, require login, be unavailable or serve non-PDFs.
Test a small sample and monitor compute, storage and bandwidth.
