---
title: Use Sona Systems
slug: /Use-Sona-Systems.html
sidebar_position: 5
---

You can recruit participants through [Sona Systems](https://www.sona-systems.com/) and grant credit automatically when they finish your JATOS study. Sona adds a unique survey code to each participant's study link. JATOS passes that code back to Sona when the study ends. You don't need to write JavaScript for this setup.

### 1. Copy your JATOS study link

Open **Study Links** on a JATOS server your participants can reach. Copy a **General Multiple** link so you can test the study repeatedly and different participants can use the same browser.

If you want to limit participation to one run per browser, choose **General Single** instead. See [Run your study with study links](Run-your-Study-with-Study-Links.html).

### 2. Create an external study in Sona

In Sona, choose **Add New Study** and select **Online External Study**. Paste your JATOS link into **Study URL** and append `?SONA_ID=%SURVEY_CODE%`. If the link already contains a `?`, append `&SONA_ID=%SURVEY_CODE%` instead.

For example, your Study URL might look like this:

```text
https://jatos.example.edu/publix/v6UkpHR8Sfu?SONA_ID=%SURVEY_CODE%
```

Keep `%SURVEY_CODE%` exactly as shown, including both percent signs. Sona replaces it with the participant's survey code when they follow the link.

Fill in the remaining study details and save. On the study information page, copy the **Client-Side Completion URL** for this study.

### 3. Set up automatic credit in JATOS

Open **Study Properties** in JATOS and paste the completion URL into **End Redirect URL**. Replace only the placeholder at the end of `survey_code=XXXX` with `[SONA_ID]`, including the square brackets. Keep the domain, experiment ID and credit token from your own Sona study.

```text
https://example.sona-systems.com/webstudy_credit.aspx?experiment_id=123&credit_token=abc123&survey_code=[SONA_ID]
```

Save the study properties. When the study finishes, JATOS replaces `[SONA_ID]` with the code from the study link and redirects the participant to Sona for credit. See [how end redirects work](End-page-after-your-study-finished.html#2-study-properties-end-redirect-url).

If you reuse your JATOS study for a new Sona study, update the completion URL too. Each Sona study has its own URL.

### 4. Test the connection

1. While signed in as a researcher, open the study information page in Sona and click **Sample Link with Embedded ID Code**. Starting from Sona lets you test both directions of the redirect.
2. Complete the JATOS study and check that you return to Sona.
3. Check that Sona names the correct study and says it didn't award credit because you aren't a participant. This is the expected result for a researcher account.

If the sample link is missing or the test fails, follow [Sona's integration checklist](https://www.sona-systems.com/help/integration_test/). To verify that credit is awarded, [test with a participant account](https://www.sona-systems.com/researcher/testing-external-study-credit-granting/).
