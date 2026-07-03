interface ButtonOptions {
  text: string;
  link: string;
  type?: "brown" | "green";
  align?: "left" | "center" | "right";
}

export function renderButton(options: ButtonOptions): string {
  const align = options.align ?? "center";
  const type = options.type ?? "brown";

  // Brown: #5A3E2B, Green (light): #768C3A or dark green: #4A5E28.
  // The offer uses green (#768C3A/olive) and reset password uses brown (#5A3E2B).
  const bgColor = type === "brown" ? "#5A3E2B" : "#768C3A";

  return `
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
      <tr>
        <td align="${align}">
          <table border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center" bgcolor="${bgColor}" style="-webkit-border-radius: 8px; -moz-border-radius: 8px; border-radius: 8px;">
                <a href="${options.link}" target="_blank" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 13px; font-weight: bold; color: #FDFAF3; text-decoration: none; padding: 14px 28px; display: inline-block; letter-spacing: 1px; text-transform: uppercase;">
                  ${options.text}
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}
