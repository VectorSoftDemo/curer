import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.TO_EMAIL) {
    console.error("❌ Missing email configuration in .env");
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.post("/sendemail", async (req, res) => {
    try {
        const { email, contact, clinic, state, message } = req.body;

        if (!email || typeof email !== "string" || !email.includes("@")) {
            return res.status(400).json({ success: false, error: "Invalid recipient email" });
        }

        // const transporter = nodemailer.createTransport({
        //     host: "smtp.gmail.com",
        //     port: 465,
        //     secure: true,
        //     auth: {
        //         user: process.env.EMAIL_USER,
        //         pass: process.env.EMAIL_PASS,
        //     },
        // });

        const transporter = nodemailer.createTransport({
            host: "smtp.office365.com", // Outlook SMTP host
            port: 587,                  // TLS port
            secure: false,              // Must be false for STARTTLS
            auth: {
                user: process.env.EMAIL_USER, // your full Outlook email
                pass: process.env.EMAIL_PASS, // your Outlook app password
            },
            tls: {
                ciphers: 'SSLv3', // helps with some older servers
            },
        });


        const formattedMessage = (message || "").replace(/\n/g, "<br/>");

        console.log(process.env.TO_EMAIL);
        

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.TO_EMAIL,
            subject: "New Form Submission",
            html: `
                <h2>New Contact Submission Received from Website</h2>
                <hr />
                <p><strong>Recipient Email:</strong> ${email}</p>
                <p><strong>Contact Number:</strong> ${contact}</p>
                <p><strong>Clinic Name:</strong> ${clinic}</p>
                <p><strong>State:</strong> ${state}</p>
                <p><strong>Message:</strong></p>
                <blockquote style="margin-left: 1rem; color: #555;">${formattedMessage}</blockquote>
                <hr />
                <p style="font-size: 0.9rem; color: #888;">This message was sent from your website contact form.</p>
            `,
        };

        await transporter.sendMail(mailOptions);

        return res.json({ success: true, message: "Email sent successfully!" });
    } catch (error) {
        console.error("Error sending email:", error);
        return res.status(500).json({ success: false, error: "Email sending failed" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
