# CivicID

**[Open the live CivicID website](https://xkoku92-del.github.io/civicid-checker/)**

A responsive, browser-only Indian CIN and LLPIN format checker. Open `index.html` directly or serve this directory with any static web host. No installation or account is needed to run the checker.

## Features

- Paste one identifier per line, with case and surrounding whitespace normalized.
- Decode CIN listing status, industry code, state or territory, incorporation year, company type and ROC registration number.
- Recognize conventional hyphenated LLPINs and compact equivalents.
- Show field-specific errors, expandable details, result filters and CSV export.
- Run up to 1,000 identifiers or 100,000 characters per check.
- Use the format guide for examples and links to reference material.

## Scope

A valid format means the identifier matches the supported structure and recognized state and company-type codes. It does not establish that the identifier was issued, is current, or belongs to a particular entity. Industry codes are checked for five-digit structure only. Unrecognized codes are reported as invalid by this checker and may require manual review. LLPINs do not encode state, year or listing status. Verify registration using the [MCA master data service](https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html).

All checking happens in the browser. Input is not sent to a server or saved by the app. The initial results are illustrative examples.

## Project structure

- `index.html` contains the page and format guide.
- `styles.css` contains responsive styling.
- `checker.js` contains the standalone parsing and validation rules.
- `app.js` connects the interface to the checker.
- `checker.test.cjs` contains automated tests using Node's built-in test runner.
- `mark.svg` is the brand icon.

## Run locally

Double-click `index.html`, or from this folder run:

    python -m http.server 8000

To use the hosted site, [open CivicID live](https://xkoku92-del.github.io/civicid-checker/).

To run the tests with a recent Node.js version:

    node --test checker.test.cjs

## Publish with GitHub Pages

1. Create a public GitHub repository and upload the contents of this folder to its root.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then select your main branch and the root folder.
4. Save and wait for the Pages deployment. Open the URL displayed in the Pages settings.

The same files can be hosted on any static host. No build step is required.

## References

- [MCA CIN metadata](https://www.mcacdm.nic.in/docs/metadata.pdf)
- [MoSPI Annual Survey of Industries manual](https://www.mospi.gov.in/sites/default/files/publication_reports/ASI/ASI_Manual_2022-23.pdf#page=24)
- [CIN and LLPIN format guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [MCA Find LLPIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html)

## Submission checklist

The hiring brief also asks for a public repository, a live link, original AI chat exports in an `ai-chats` folder, and a short video explaining the project in your own words. Export the actual conversation using your chat tool's export feature. Record the video yourself and share the links as requested by the hiring team.

## AI chat prompts

The following user prompts were transcribed from the available CivicID chat screenshots. The [chat transcript](ai%20chats/civicid_chat_transcript_from_pdf.md) includes the visible assistant replies.

1. Hey chatty from tis photos i want to build a CIN check web page so pls help me to build a web page look have nice and professional
2. I want one video also
3. when oi open this in mobile this shows this error foix this
4. upload it in the github by yourself
5. now check
6. i signed in chrome see
7. done see
8. i mean not the video the project the web that you madew ok
9. give me link of the github to open my web
10. Dai one live page also want

