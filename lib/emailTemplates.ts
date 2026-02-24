// === EMAIL TEMPLATES ===
// Templates HTML pour les emails envoyés depuis SGI 2.0

const baseStyles = `
  body { margin: 0; padding: 0; background-color: #f4f4f7; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; }
  .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
  .header { background-color: #1a1a2e; padding: 30px 40px; text-align: center; }
  .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 2px; }
  .header .subtitle { color: #a78bfa; font-size: 12px; letter-spacing: 3px; margin-top: 5px; text-transform: uppercase; }
  .body-content { padding: 40px; color: #333333; line-height: 1.6; }
  .body-content h2 { color: #1a1a2e; font-size: 20px; margin-top: 0; }
  .body-content p { margin: 0 0 15px; font-size: 15px; }
  .info-box { background-color: #f8f9ff; border-left: 4px solid #a78bfa; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0; }
  .info-box .label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .info-box .value { font-size: 18px; color: #1a1a2e; font-weight: 600; }
  .amount-box { background-color: #1a1a2e; padding: 25px; border-radius: 12px; text-align: center; margin: 25px 0; }
  .amount-box .label { color: #a78bfa; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; }
  .amount-box .amount { color: #ffffff; font-size: 32px; font-weight: 700; margin-top: 5px; }
  .btn { display: inline-block; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px; text-align: center; }
  .btn-primary { background-color: #a78bfa; color: #ffffff !important; }
  .btn-pay { background-color: #10b981; color: #ffffff !important; }
  .footer { background-color: #f4f4f7; padding: 30px 40px; text-align: center; }
  .footer p { color: #999; font-size: 12px; margin: 0 0 5px; }
  .divider { border: none; border-top: 1px solid #eee; margin: 25px 0; }
  .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
  .detail-label { color: #666; font-size: 14px; }
  .detail-value { color: #1a1a2e; font-size: 14px; font-weight: 600; }
  table.details { width: 100%; border-collapse: collapse; margin: 15px 0; }
  table.details td { padding: 10px 0; font-size: 14px; border-bottom: 1px solid #f0f0f0; }
  table.details td:last-child { text-align: right; font-weight: 600; color: #1a1a2e; }
  table.details td:first-child { color: #666; }
`;

function wrapTemplate(content: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${baseStyles}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>SAS JOEL</h1>
      <div class="subtitle">Système de Gestion des Interventions</div>
    </div>
    ${content}
    <div class="footer">
      <p><strong>SAS JOEL</strong></p>
      <p>45 Rue Boursault, 75017 Paris</p>
      <p>Tél: 01 41 69 10 08 | Email: contact@monjoel.com</p>
      <p style="margin-top: 15px; color: #bbb; font-size: 11px;">
        Ce message a été envoyé automatiquement depuis le SGI 2.0 de SAS JOEL.
      </p>
    </div>
  </div>
</body>
</html>`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

// === 1. DEVIS GLOBAL ===
export function devisGlobalEmail({
  clientNom,
  numeroDevis,
  totalMainOeuvreTTC,
  totalMaterielTTC,
  totalTTC,
  lienPaiement,
}: {
  clientNom: string;
  numeroDevis: string;
  totalMainOeuvreTTC: number;
  totalMaterielTTC: number;
  totalTTC: number;
  lienPaiement?: string;
}): string {
  const paymentSection = lienPaiement
    ? `
    <hr class="divider" />
    <div style="text-align: center; margin: 30px 0;">
      <p style="color: #666; margin-bottom: 15px;">Vous pouvez procéder au règlement en ligne :</p>
      <a href="${lienPaiement}" class="btn btn-pay" style="color: #ffffff;">
        Payer en ligne
      </a>
    </div>`
    : '';

  return wrapTemplate(`
    <div class="body-content">
      <h2>Bonjour ${clientNom},</h2>
      <p>
        Nous avons le plaisir de vous transmettre votre devis pour l'intervention prévue.
        Vous trouverez ci-joint le document détaillé reprenant l'ensemble des prestations.
      </p>

      <div class="info-box">
        <div class="label">Numéro de devis</div>
        <div class="value">${numeroDevis}</div>
      </div>

      <table class="details">
        <tr>
          <td>Prestations (main d'œuvre)</td>
          <td>${formatCurrency(totalMainOeuvreTTC)}</td>
        </tr>
        <tr>
          <td>Fournitures (matériel)</td>
          <td>${formatCurrency(totalMaterielTTC)}</td>
        </tr>
      </table>

      <div class="amount-box">
        <div class="label">Montant total TTC</div>
        <div class="amount">${formatCurrency(totalTTC)}</div>
      </div>

      <p>
        N'hésitez pas à nous contacter pour toute question ou pour valider ce devis.
        Nous restons à votre disposition.
      </p>

      ${paymentSection}

      <p style="margin-top: 30px;">
        Cordialement,<br/>
        <strong>L'équipe SAS JOEL</strong>
      </p>
    </div>
  `);
}

// === 2. FACTURE ARTISAN (envoyée au client) ===
export function factureArtisanEmail({
  clientNom,
  numeroFacture,
  artisanNom,
  totalTTC,
}: {
  clientNom: string;
  numeroFacture: string;
  artisanNom: string;
  totalTTC: number;
}): string {
  return wrapTemplate(`
    <div class="body-content">
      <h2>Bonjour ${clientNom},</h2>
      <p>
        Veuillez trouver ci-joint la facture correspondant aux prestations de main d'œuvre
        réalisées par <strong>${artisanNom}</strong> dans le cadre de votre intervention.
      </p>

      <div class="info-box">
        <div class="label">Numéro de facture</div>
        <div class="value">${numeroFacture}</div>
      </div>

      <div class="amount-box">
        <div class="label">Montant total TTC</div>
        <div class="amount">${formatCurrency(totalTTC)}</div>
      </div>

      <p>
        Cette facture détaille l'ensemble des prestations réalisées par l'artisan.
        Pour toute question, n'hésitez pas à nous contacter.
      </p>

      <p style="margin-top: 30px;">
        Cordialement,<br/>
        <strong>L'équipe SAS JOEL</strong>
      </p>
    </div>
  `);
}

// === 3. FACTURE MATERIEL (envoyée au client) ===
export function factureMaterielEmail({
  clientNom,
  numeroFacture,
  totalTTC,
}: {
  clientNom: string;
  numeroFacture: string;
  totalTTC: number;
}): string {
  return wrapTemplate(`
    <div class="body-content">
      <h2>Bonjour ${clientNom},</h2>
      <p>
        Veuillez trouver ci-joint la facture relative aux fournitures et matériaux 
        utilisés lors de votre intervention.
      </p>

      <div class="info-box">
        <div class="label">Numéro de facture</div>
        <div class="value">${numeroFacture}</div>
      </div>

      <div class="amount-box">
        <div class="label">Montant total TTC</div>
        <div class="amount">${formatCurrency(totalTTC)}</div>
      </div>

      <p>
        Ce document détaille l'ensemble du matériel fourni par SAS JOEL.
        N'hésitez pas à nous contacter en cas de question.
      </p>

      <p style="margin-top: 30px;">
        Cordialement,<br/>
        <strong>L'équipe SAS JOEL</strong>
      </p>
    </div>
  `);
}

// === 4. FACTURE FRAIS / COMMISSION (envoyée à l'artisan) ===
export function factureFraisEmail({
  artisanNom,
  numeroFacture,
  commissionTTC,
}: {
  artisanNom: string;
  numeroFacture: string;
  commissionTTC: number;
}): string {
  return wrapTemplate(`
    <div class="body-content">
      <h2>Bonjour ${artisanNom},</h2>
      <p>
        Veuillez trouver ci-joint la facture de commission correspondant à la mise en 
        relation effectuée par SAS JOEL dans le cadre de l'intervention réalisée.
      </p>

      <div class="info-box">
        <div class="label">Numéro de facture</div>
        <div class="value">${numeroFacture}</div>
      </div>

      <div class="amount-box">
        <div class="label">Montant commission TTC</div>
        <div class="amount">${formatCurrency(commissionTTC)}</div>
      </div>

      <p>
        Cette facture correspond aux frais de mise en relation convenus.
        Pour toute question relative à ce document, n'hésitez pas à nous contacter.
      </p>

      <p style="margin-top: 30px;">
        Cordialement,<br/>
        <strong>L'équipe SAS JOEL</strong>
      </p>
    </div>
  `);
}
