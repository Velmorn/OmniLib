package com.omnilib.features.account.service;

import org.springframework.web.util.HtmlUtils;

record AccountEmail(String subject, String text, String html) {
    static AccountEmail verification(String code, long expiresInMinutes) {
        return create("Verify your OmniLib email", "Confirm your email",
                "Enter this code in OmniLib to confirm your email address.", code, expiresInMinutes);
    }

    static AccountEmail passwordReset(String code, long expiresInMinutes) {
        return create("Reset your OmniLib password", "Reset your password",
                "Enter this code in OmniLib to choose a new password.", code, expiresInMinutes);
    }

    private static AccountEmail create(String subject, String heading, String instruction, String code,
            long expiresInMinutes) {
        String expiry = "This code expires in " + expiresInMinutes + " minutes.";
        String footer = "If you didn't request this code, you can ignore this email.";
        String text = heading + "\n\n" + instruction + "\n\n" + code + "\n\n" + expiry + "\n" + footer;
        String html = """
                <!doctype html>
                <html lang="en">
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <title>%s</title>
                </head>
                <body style="margin:0;background-color:#111314;font-family:Arial,sans-serif;color:#ffffff">
                    <table role="presentation" width="100%%" cellpadding="0" cellspacing="0"
                           style="background-color:#111314">
                        <tr><td align="center" style="padding:32px 16px">
                            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0"
                                   style="max-width:520px">
                                <tr><td style="padding:0 0 16px;color:#1bd96a;font-size:24px;font-weight:bold">
                                    OmniLib
                                </td></tr>
                                <tr><td style="padding:28px;background-color:#1a1d1e;border:1px solid #2b3033;border-radius:16px">
                                    <h1 style="margin:0 0 12px;font-size:26px;line-height:1.2;color:#ffffff">%s</h1>
                                    <p style="margin:0 0 20px;font-size:16px;line-height:1.5;color:#d8e0db">%s</p>
                                    <p style="margin:0 0 16px;padding:16px 12px;border:1px solid #2b3033;border-radius:10px;background-color:#111314;color:#1bd96a;text-align:center;font-family:monospace;font-size:26px;font-weight:bold;letter-spacing:3px">%s</p>
                                    <p style="margin:0;font-size:14px;line-height:1.5;color:#d8e0db">%s</p>
                                </td></tr>
                                <tr><td style="padding:16px 0 0;font-size:13px;line-height:1.5;color:#a9b4ad">%s</td></tr>
                            </table>
                        </td></tr>
                    </table>
                </body>
                </html>
                """.formatted(subject, heading, instruction, HtmlUtils.htmlEscape(code), expiry, footer);
        return new AccountEmail(subject, text, html);
    }
}
