// Email templates for invitations

interface InvitationTemplateVars {
  organizationName: string;
  inviterName: string;
  role: string;
  acceptUrl: string;
}

export function getInvitationEmailHtml(vars: InvitationTemplateVars): string {
  const isAdmin = vars.role === 'admin';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>You're invited to join ${vars.organizationName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
          .button { display: inline-block; background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Expensify!</h1>
          </div>

          <p>Hi there,</p>

          <p><strong>${vars.inviterName}</strong> has invited you to join <strong>${vars.organizationName}</strong> on Expensify.</p>

          <p>As a ${vars.role}, you'll be able to:</p>
          <ul>
            ${isAdmin
              ? `
                <li>Create and manage expense policies</li>
                <li>Invite team members</li>
                <li>Review and approve expense submissions</li>
              `
              : `
                <li>Submit expense reimbursement requests</li>
                <li>Track your expense history</li>
                <li>View organization policies</li>
              `
            }
          </ul>

          <p>Click the button below to accept your invitation and get started:</p>

          <a href="${vars.acceptUrl}" class="button">Accept Invitation</a>

          <p><small>This invitation will expire in 7 days.</small></p>

          <div class="footer">
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
            <p>© 2025 Expensify. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getInvitationEmailText(vars: InvitationTemplateVars): string {
  const isAdmin = vars.role === 'admin';

  return `
You're invited to join ${vars.organizationName} on Expensify!

Hi there,

${vars.inviterName} has invited you to join ${vars.organizationName} on Expensify.

As a ${vars.role}, you'll be able to:
${isAdmin
  ? `- Create and manage expense policies
- Invite team members
- Review and approve expense submissions`
  : `- Submit expense reimbursement requests
- Track your expense history
- View organization policies`
}

To accept your invitation, visit: ${vars.acceptUrl}

This invitation will expire in 7 days.

If you didn't expect this invitation, you can safely ignore this email.

© 2025 Expensify. All rights reserved.
  `.trim();
}

export function getInvitationEmailSubject(organizationName: string): string {
  return `You're invited to join ${organizationName} on Expensify`;
}