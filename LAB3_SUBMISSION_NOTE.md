# Lab 3 Submission Note - CraftRoots Revenue Automation

## Project Name
CraftRoots Revenue Automation and Lead Routing

## Product Context
CraftRoots is an artisan experience booking platform where travelers submit craft workshop requests and artisans host hands-on sessions.

## Lab 3 Objective
This lab demonstrates revenue automation using n8n. The workflow captures incoming traveler leads, scores them, routes them to the correct team, stores the lead in a spreadsheet database, and returns a visible routing result to the CraftRoots website.

## Workflow

```text
CraftRoots Website Form
-> n8n Lead Capture Webhook
-> Clean Score and Route Lead
-> Google Sheets Append Row
-> Return Routing Result to Website
-> Visible Lead Pipeline Page
```

## What I Built

1. A CraftRoots landing page with a booking/lead form.
2. A visible lead submission page (`leads.html`).
3. A customer/lead pipeline page (`customers.html`).
4. An n8n workflow with:
   - Webhook trigger
   - Lead cleaning and scoring logic
   - Google Sheets append row node
   - Webhook response node
5. A spreadsheet template: `CraftRoots_Lab3_Lead_Tracker.xlsx`.

## Lead Routing Logic

- Normal traveler leads route to `Traveler Success`.
- Family/safety/accessibility leads route to `Customer Success`.
- Corporate or high group-size leads route to `Revenue / Enterprise Team`.
- Cultural research leads route to `Cultural Experience Specialist`.
- B2B/partnership/sourcing leads route to `Partnerships Team`.
- Missing required fields route to `Human Review Queue`.

## Demo Proof

For the demo, I will show:

1. Lead submitted from CraftRoots `leads.html`.
2. Routing result returned on the website.
3. Lead visible in `customers.html` pipeline.
4. n8n successful execution log.
5. New row added in Google Sheets `Lead Database`.

## Risk Handling

This workflow avoids over-automation by not confirming final bookings automatically. It only classifies and routes the lead, while humans handle booking confirmation, accessibility checks, availability verification, and high-value sales follow-up.
