
import os
import resend

from dotenv import load_dotenv
from datetime import datetime, timezone
from html import escape


# ================= CONFIGURATION =================

load_dotenv()

resend.api_key = os.getenv("RESEND_API_KEY")

FRONTEND_URL = "https://clinical-document-analysis.vercel.app"

LOGO_URL = f"{FRONTEND_URL}/cliniq-logo.webp"

SENDER_EMAIL = "CliniQ <onboarding@resend.dev>"


# ================= PASSWORD RESET EMAIL =================

def send_reset_email(to_email: str, reset_link: str):

    current_year = datetime.now(timezone.utc).year

    safe_reset_link = escape(reset_link, quote=True)

    # ================= PLAIN TEXT FALLBACK =================

    text_content = f"""
Hello,

We received a request to reset your CliniQ account password.

Use the following link to create a new password:

{reset_link}

This link expires in 15 minutes and can only be used once successfully.

If you did not request a password reset, please ignore this email.
Your existing password will remain unchanged.

Best regards,
The CliniQ Team

CliniQ - Healthcare Intelligence Platform
{FRONTEND_URL}

Copyright {current_year} CliniQ.
This is an automated email. Please do not reply.
"""

    # ================= PREMIUM HTML EMAIL =================

    html_content = f"""
<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Reset your CliniQ password</title>

</head>

<body style="
    margin:0;
    padding:0;
    background-color:#f1f5f9;
    font-family:Arial, Helvetica, sans-serif;
    color:#0f172a;
    -webkit-text-size-adjust:100%;
    -ms-text-size-adjust:100%;
">

    <!-- EMAIL PREVIEW TEXT -->

    <div style="
        display:none;
        max-height:0;
        overflow:hidden;
        opacity:0;
        color:transparent;
    ">
        Reset your CliniQ password.
        Your password reset link is valid for 15 minutes.
    </div>

    <!-- OUTER EMAIL CONTAINER -->

    <table
        role="presentation"
        width="100%"
        cellspacing="0"
        cellpadding="0"
        border="0"
        style="background-color:#f1f5f9;"
    >

        <tr>

            <td align="center" style="padding:32px 12px;">

                <!-- MAIN EMAIL CARD -->

                <table
                    role="presentation"
                    width="100%"
                    cellspacing="0"
                    cellpadding="0"
                    border="0"
                    style="
                        max-width:600px;
                        background-color:#ffffff;
                        border:1px solid #e2e8f0;
                        border-radius:20px;
                        overflow:hidden;
                    "
                >

                    <!-- TOP ACCENT LINE -->

                    <tr>
                        <td style="
                            height:5px;
                            background-color:#0d9488;
                            font-size:0;
                            line-height:0;
                        ">

                            &nbsp;

                        </td>
                    </tr>

                    <!-- CLINIQ BRAND HEADER -->

                    <tr>

                        <td
                            align="center"
                            style="
                                padding:24px 24px 20px;
                                background-color:#ffffff;
                            "
                        >

                            <a
                                href="{FRONTEND_URL}"
                                style="text-decoration:none;"
                            >

                                <img
                                    src="{LOGO_URL}"
                                    alt="CliniQ"
                                    width="180"
                                    style="
                                        display:block;
                                        width:180px;
                                        max-width:100%;
                                        height:auto;
                                        margin:0 auto;
                                        border:0;
                                    "
                                />

                            </a>

                            <p style="
                                margin:0;
                                font-size:11px;
                                font-weight:700;
                                letter-spacing:2px;
                                text-transform:uppercase;
                                color:#64748b;
                            ">

                                Healthcare Intelligence

                            </p>

                        </td>

                    </tr>

                    <!-- PREMIUM HERO SECTION -->

                    <tr>

                        <td
                            align="center"
                            style="
                                padding:38px 24px;
                                background-color:#082f35;
                                background-image:linear-gradient(
                                    135deg,
                                    #0f172a,
                                    #134e4a,
                                    #0f766e
                                );
                                color:#ffffff;
                            "
                        >

                            <!-- SECURITY ICON -->

                            <table
                                role="presentation"
                                cellspacing="0"
                                cellpadding="0"
                                border="0"
                            >

                                <tr>

                                    <td
                                        align="center"
                                        valign="middle"
                                        width="64"
                                        height="64"
                                        style="
                                            background-color:#115e59;
                                            border:1px solid #2dd4bf;
                                            border-radius:18px;
                                            font-size:30px;
                                            line-height:64px;
                                        "
                                    >

                                        &#128274;

                                    </td>

                                </tr>

                            </table>

                            <p style="
                                margin:22px 0 10px;
                                font-size:11px;
                                font-weight:700;
                                letter-spacing:2px;
                                text-transform:uppercase;
                                color:#99f6e4;
                            ">

                                Account Recovery

                            </p>

                            <h1 style="
                                margin:0;
                                font-size:30px;
                                line-height:1.3;
                                font-weight:700;
                                letter-spacing:-0.5px;
                                color:#ffffff;
                            ">

                                Reset your password

                            </h1>

                            <p style="
                                margin:12px 0 0;
                                font-size:14px;
                                line-height:1.7;
                                color:#ccfbf1;
                            ">

                                Recover access to your clinical workspace.

                            </p>

                        </td>

                    </tr>

                    <!-- EMAIL BODY -->

                    <tr>

                        <td style="padding:32px 28px;">

                            <p style="
                                margin:0 0 16px;
                                font-size:17px;
                                font-weight:600;
                                color:#0f172a;
                            ">

                                Hello,

                            </p>

                            <p style="
                                margin:0 0 22px;
                                font-size:15px;
                                line-height:1.8;
                                color:#475569;
                            ">

                                We received a request to reset the
                                password for your <strong>CliniQ</strong>
                                account.

                                Click the button below to create a new
                                password and regain access to your
                                clinical workspace.

                            </p>

                            <!-- RESET PASSWORD BUTTON -->

                            <table
                                role="presentation"
                                cellspacing="0"
                                cellpadding="0"
                                border="0"
                                width="100%"
                            >

                                <tr>

                                    <td
                                        align="center"
                                        style="padding:4px 0 26px;"
                                    >

                                        <table
                                            role="presentation"
                                            cellspacing="0"
                                            cellpadding="0"
                                            border="0"
                                        >

                                            <tr>

                                                <td
                                                    align="center"
                                                    bgcolor="#0d9488"
                                                    style="
                                                        background-color:#0d9488;
                                                        border-radius:12px;
                                                        box-shadow:0 6px 16px rgba(
                                                            13,148,136,0.18
                                                        );
                                                    "
                                                >

                                                    <a
                                                        href="{safe_reset_link}"
                                                        style="
                                                            display:inline-block;
                                                            padding:17px 38px;
                                                            border:1px solid #0d9488;
                                                            border-radius:12px;
                                                            color:#ffffff;
                                                            text-decoration:none;
                                                            font-size:15px;
                                                            font-weight:700;
                                                        "
                                                    >

                                                        Reset My Password
                                                        &nbsp; &#8594;

                                                    </a>

                                                </td>

                                            </tr>

                                        </table>

                                    </td>

                                </tr>

                            </table>

                            <!-- EXPIRATION NOTICE -->

                            <table
                                role="presentation"
                                width="100%"
                                cellspacing="0"
                                cellpadding="0"
                                border="0"
                                style="
                                    background-color:#f0fdfa;
                                    border:1px solid #ccfbf1;
                                    border-radius:12px;
                                "
                            >

                                <tr>

                                    <td
                                        width="42"
                                        valign="top"
                                        style="
                                            padding:18px 0 18px 16px;
                                            font-size:23px;
                                        "
                                    >

                                        &#9201;

                                    </td>

                                    <td style="padding:18px 16px 18px 8px;">

                                        <p style="
                                            margin:0 0 6px;
                                            font-size:14px;
                                            font-weight:700;
                                            color:#115e59;
                                        ">

                                            Link expires in 15 minutes

                                        </p>

                                        <p style="
                                            margin:0;
                                            font-size:13px;
                                            line-height:1.7;
                                            color:#475569;
                                        ">

                                            For your security, this link
                                            is valid for one successful
                                            password reset only.

                                        </p>

                                    </td>

                                </tr>

                            </table>

                            <!-- SECURITY INFORMATION -->

                            <div style="
                                margin-top:28px;
                                padding-top:24px;
                                border-top:1px solid #e2e8f0;
                            ">

                                <h3 style="
                                    margin:0 0 10px;
                                    font-size:14px;
                                    font-weight:700;
                                    color:#0f172a;
                                ">

                                    Didn't request a password reset?

                                </h3>

                                <p style="
                                    margin:0;
                                    font-size:13px;
                                    line-height:1.8;
                                    color:#64748b;
                                ">

                                    If you did not request this change,
                                    you can safely ignore this email.
                                    Your existing password will remain
                                    unchanged.

                                    Never share your password reset
                                    link with anyone.

                                </p>

                            </div>

                            <!-- FALLBACK RESET LINK -->

                            <div style="
                                margin-top:24px;
                                padding:16px;
                                background-color:#f8fafc;
                                border:1px solid #e2e8f0;
                                border-radius:10px;
                            ">

                                <p style="
                                    margin:0 0 8px;
                                    font-size:12px;
                                    line-height:1.7;
                                    color:#64748b;
                                ">

                                    If the button above does not work,
                                    copy and paste this link into your
                                    browser:

                                </p>

                                <a
                                    href="{safe_reset_link}"
                                    style="
                                        font-size:11px;
                                        line-height:1.7;
                                        color:#0d9488;
                                        text-decoration:underline;
                                        word-break:break-all;
                                        overflow-wrap:anywhere;
                                    "
                                >

                                    {safe_reset_link}

                                </a>

                            </div>

                            <!-- SIGNATURE -->

                            <p style="
                                margin:28px 0 6px;
                                font-size:14px;
                                color:#64748b;
                            ">

                                Best regards,

                            </p>

                            <p style="
                                margin:0;
                                font-size:15px;
                                font-weight:700;
                                color:#0f172a;
                            ">

                                The CliniQ Team

                            </p>

                        </td>

                    </tr>

                    <!-- PREMIUM EMAIL FOOTER -->

                    <tr>

                        <td
                            align="center"
                            style="
                                padding:30px 24px;
                                background-color:#f8fafc;
                                border-top:1px solid #e2e8f0;
                            "
                        >

                            <p style="
                                margin:0 0 8px;
                                font-size:22px;
                                font-weight:800;
                                letter-spacing:-0.7px;
                                color:#0f172a;
                            ">

                                Clini<span style="color:#0d9488;">Q</span>

                            </p>

                            <p style="
                                margin:0;
                                font-size:12px;
                                font-weight:600;
                                color:#0f766e;
                            ">

                                Healthcare Intelligence Platform

                            </p>

                            <p style="
                                margin:12px 0 18px;
                                font-size:11px;
                                line-height:1.8;
                                color:#64748b;
                            ">

                                Clinical NLP &bull; EHR Integration
                                &bull; Analytics

                            </p>

                            <!-- FOOTER LINKS -->

                            <p style="
                                margin:0 0 18px;
                                font-size:12px;
                                line-height:2;
                            ">

                                <a
                                    href="{FRONTEND_URL}"
                                    style="
                                        color:#0d9488;
                                        text-decoration:none;
                                    "
                                >

                                    Website

                                </a>

                                &nbsp;&nbsp;|&nbsp;&nbsp;

                                <a
                                    href="{FRONTEND_URL}/privacy"
                                    style="
                                        color:#0d9488;
                                        text-decoration:none;
                                    "
                                >

                                    Privacy

                                </a>

                                &nbsp;&nbsp;|&nbsp;&nbsp;

                                <a
                                    href="{FRONTEND_URL}/contact"
                                    style="
                                        color:#0d9488;
                                        text-decoration:none;
                                    "
                                >

                                    Help &amp; Support

                                </a>

                            </p>

                            <p style="
                                margin:0 0 8px;
                                font-size:11px;
                                color:#94a3b8;
                            ">

                                &copy; {current_year} CliniQ.
                                All rights reserved.

                            </p>

                            <p style="
                                margin:0;
                                font-size:10px;
                                line-height:1.7;
                                color:#94a3b8;
                            ">

                                This is an automated email.
                                Please do not reply.

                            </p>

                        </td>

                    </tr>

                </table>

            </td>

        </tr>

    </table>

</body>
</html>
"""

    # ================= SEND EMAIL USING RESEND =================

    resend.Emails.send({
        "from": SENDER_EMAIL,
        "to": [to_email],
        "subject": "Reset your CliniQ password",
        "html": html_content,
        "text": text_content,
    })
