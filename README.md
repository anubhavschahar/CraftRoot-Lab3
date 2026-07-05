# CraftRoots - Landing Page + Visible Lead Pipeline + Spreadsheet Storage

CraftRoots is an artisan experience booking platform where travelers become makers and artisans become hosts.

This package contains the complete Lab 3 revenue automation demo. It keeps the CraftRoots website from the visible lead demo and adds a spreadsheet template plus an n8n workflow route where every website lead can be appended into Google Sheets.

## Main pages

- `index.html` - CraftRoots product landing page
- `leads.html` - Booking/lead form that sends JSON to n8n
- `customers.html` - Visible lead pipeline showing routed customer requests
- `style.css` - Responsive styling
- `script.js` - Navigation and filters
- `lead-demo.js` - Form submission, n8n response handling, and visible pipeline logic

## Spreadsheet

- `CraftRoots_Lab3_Lead_Tracker.xlsx` - lead tracker template with:
  - `Lead Database`
  - `Dashboard`
  - `Routing Rules`
  - `n8n Setup`
  - `Sample Leads`

Important: n8n cannot update the local Excel file directly. Upload this Excel file to Google Drive and open it as a Google Sheet. n8n will append rows into that online Google Sheet.

## n8n workflows

- `n8n_workflows/craftroots_traveler_lead_routing_with_cors.json` - simple visible demo without spreadsheet storage
- `n8n_workflows/craftroots_traveler_lead_routing_with_google_sheets.json` - full Lab 3 workflow with Google Sheets append row node

Use the Google Sheets workflow for final Lab 3 submission.

## Recommended live flow

```text
CraftRoots leads.html
        -> n8n Production Webhook
        -> Clean Score and Route Lead
        -> Append Row in Google Sheet
        -> Return Routing Result
        -> customers.html visible pipeline
```

## What to demo

1. Open `index.html` and click `Book a workshop`.
2. On `leads.html`, paste the n8n Production webhook URL.
3. Load Priya, Ananya, or Rahul sample data.
4. Submit the lead to n8n.
5. Show the route/priority result on the same page.
6. Open `customers.html` and show the visible customer pipeline.
7. Open n8n -> Executions and show the successful run.
8. Open the Google Sheet and show the new row inside `Lead Database`.

## Deployment

Upload these files to GitHub Pages. Use the n8n Production URL after the workflow is published/active.

Recommended repository name: `craftroots-lab3-revenue-automation`

## Setup guide

Read this file before the final demo:

- `docs/GOOGLE_SHEETS_LIVE_SETUP.md`
