@const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.join(__dirname, 'Facture_Artisan_Kone_Bah_202602-7627.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 50 });
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// --- CONFIG ---
const artisan = {
  nom_societe: 'Kone Bah',
  nom_artisan: 'Kone Bah',
  adresse: 'Rosny sous bois',
  siret: '50764472200021',
  telephone: '',
  email: '',
};

const client = {
  nom: 'Sem Sophan',
  adresse: '26 jardins Boieldieu',
  code_postal: '92800',
  ville: 'Puteaux',
  telephone: '0679072894',
  email: 'phansem@hotmail.com',
};

const factureNumber = 'FAC-ART-202602-7627';
const devisRef = 'DEV-202602-7627';
const dateFacture = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

const lignes = [
  { description: 'Déplacement', quantite: 1, prix_unitaire: 29.00, tva: 20 },
  { description: 'Changement de cylindre suite à perte de clés', quantite: 1, prix_unitaire: 135.00, tva: 20 },
];

// Calculate totals
lignes.forEach(l => {
  l.total_ttc = l.quantite * l.prix_unitaire;
  l.total_ht = Math.round((l.total_ttc / (1 + l.tva / 100)) * 100) / 100;
});
const totalHT = lignes.reduce((s, l) => s + l.total_ht, 0);
const totalTTC = lignes.reduce((s, l) => s + l.total_ttc, 0);

const fmt = (n) => n.toFixed(2).replace('.', ',') + ' €';

// --- HEADER ---
doc.rect(0, 0, 595.28, 130).fill('#1a1a2e');

// Artisan info (left)
doc.font('Helvetica-Bold').fontSize(16).fillColor('#ffffff')
  .text(artisan.nom_societe, 50, 30);
doc.font('Helvetica').fontSize(9).fillColor('#cccccc')
  .text(artisan.nom_artisan, 50, 52)
  .text(artisan.adresse, 50, 64)
  .text('SIRET: ' + artisan.siret, 50, 76);

// Doc info (right)
doc.font('Helvetica-Bold').fontSize(14).fillColor('#FF6B00')
  .text('FACTURE', 380, 30, { align: 'right', width: 165 });
doc.font('Helvetica-Bold').fontSize(11).fillColor('#FF6B00')
  .text(factureNumber, 380, 50, { align: 'right', width: 165 });
doc.font('Helvetica').fontSize(9).fillColor('#cccccc')
  .text('Date: ' + dateFacture, 380, 68, { align: 'right', width: 165 })
  .text('Ref. Devis: ' + devisRef, 380, 80, { align: 'right', width: 165 });

// --- CLIENT SECTION ---
let y = 150;
doc.font('Helvetica-Bold').fontSize(9).fillColor('#888888')
  .text('FACTURÉ À', 50, y);
y += 16;
doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a1a2e')
  .text(client.nom, 50, y);
y += 18;
doc.font('Helvetica').fontSize(10).fillColor('#444444')
  .text(client.adresse, 50, y);
y += 14;
doc.text(client.code_postal + ' ' + client.ville, 50, y);
y += 14;
if (client.telephone) {
  doc.text('Tél: ' + client.telephone, 50, y);
  y += 14;
}
if (client.email) {
  doc.text('Email: ' + client.email, 50, y);
  y += 14;
}

// --- DESCRIPTION ---
y += 15;
doc.font('Helvetica-Bold').fontSize(11).fillColor('#FF6B00')
  .text('PRESTATIONS DE MAIN D\'ŒUVRE', 50, y);
y += 25;

// --- TABLE HEADER ---
const colX = { desc: 50, qty: 300, prix: 345, tva: 405, ht: 450, ttc: 505 };
const colW = { desc: 245, qty: 40, prix: 55, tva: 40, ht: 50, ttc: 50 };

doc.rect(50, y, 495.28, 24).fill('#FF6B00');
doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff');
doc.text('Description', colX.desc + 6, y + 7, { width: colW.desc });
doc.text('Qté', colX.qty, y + 7, { width: colW.qty, align: 'center' });
doc.text('Prix U.', colX.prix, y + 7, { width: colW.prix, align: 'right' });
doc.text('TVA', colX.tva, y + 7, { width: colW.tva, align: 'center' });
doc.text('Total HT', colX.ht, y + 7, { width: colW.ht, align: 'right' });
doc.text('Total TTC', colX.ttc, y + 7, { width: colW.ttc, align: 'right' });
y += 24;

// --- TABLE ROWS ---
lignes.forEach((l, i) => {
  if (i % 2 === 1) {
    doc.rect(50, y, 495.28, 28).fill('#f9f9f9');
  }
  doc.font('Helvetica').fontSize(9).fillColor('#333333');
  doc.text(l.description, colX.desc + 6, y + 8, { width: colW.desc });
  doc.text(String(l.quantite), colX.qty, y + 8, { width: colW.qty, align: 'center' });
  doc.text(fmt(l.prix_unitaire), colX.prix, y + 8, { width: colW.prix, align: 'right' });
  doc.text(l.tva + '%', colX.tva, y + 8, { width: colW.tva, align: 'center' });
  doc.text(fmt(l.total_ht), colX.ht, y + 8, { width: colW.ht, align: 'right' });
  doc.text(fmt(l.total_ttc), colX.ttc, y + 8, { width: colW.ttc, align: 'right' });
  y += 28;
});

// Bottom line
doc.moveTo(50, y).lineTo(545.28, y).strokeColor('#eeeeee').lineWidth(1).stroke();

// --- TOTALS ---
y += 20;
doc.font('Helvetica').fontSize(10).fillColor('#666666')
  .text('Total HT', 380, y, { width: 85, align: 'right' });
doc.font('Helvetica-Bold').fontSize(10).fillColor('#1a1a2e')
  .text(fmt(totalHT), 475, y, { width: 70, align: 'right' });

y += 22;
doc.rect(370, y - 4, 175.28, 30).fill('#FF6B00');
doc.font('Helvetica-Bold').fontSize(10).fillColor('#ffffff')
  .text('TOTAL TTC', 380, y + 3, { width: 85, align: 'right' });
doc.font('Helvetica-Bold').fontSize(12).fillColor('#ffffff')
  .text(fmt(totalTTC), 472, y + 2, { width: 70, align: 'right' });

// --- MENTION SPECIALE : RÉGLÉ EN ESPÈCES ---
y += 55;
doc.lineWidth(1.5).strokeColor('#FF6B00')
  .roundedRect(50, y, 495.28, 50, 6).stroke();
doc.fillOpacity(0.04).fill('#FF6B00');
doc.roundedRect(50, y, 495.28, 50, 6).fill();
doc.fillOpacity(1);

doc.font('Helvetica-Bold').fontSize(10).fillColor('#FF6B00')
  .text('MENTION DE PAIEMENT', 65, y + 10);
doc.font('Helvetica').fontSize(10).fillColor('#333333')
  .text('Réglé en espèces', 65, y + 28);

// --- FOOTER ---
const footerY = 760;
doc.moveTo(50, footerY).lineTo(545.28, footerY).strokeColor('#eeeeee').lineWidth(1).stroke();

doc.font('Helvetica').fontSize(8).fillColor('#999999')
  .text('Facture à régler sous 30 jours.', 50, footerY + 10, { align: 'center', width: 495.28 });
doc.text(artisan.nom_societe + ' - SIRET: ' + artisan.siret, 50, footerY + 22, { align: 'center', width: 495.28 });

doc.end();

stream.on('finish', () => {
  console.log('PDF généré : ' + outputPath);
});
