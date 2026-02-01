'use client';

import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
import { pdfStyles as styles } from '../styles';
import { Intervention, Artisan, LigneFacturation } from '@/types';

interface FactureArtisanProps {
  intervention: Intervention;
  artisan: Artisan;
  factureNumber: string;
}

export function FactureArtisan({ intervention, artisan, factureNumber }: FactureArtisanProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return amount.toFixed(2) + ' €';
  };

  // Filter only main_oeuvre lines
  const mainOeuvreLignes = intervention.lignes.filter(l => l.type === 'main_oeuvre');
  const totalHT = mainOeuvreLignes.reduce((sum, l) => sum + l.total_ht, 0);
  const totalTTC = mainOeuvreLignes.reduce((sum, l) => sum + l.total_ttc, 0);

  const headerOrangeStyle = {
    header: {
      ...styles.tableHeader,
      backgroundColor: '#FF6B00',
    },
    grandTotal: {
      ...styles.grandTotalRow,
      backgroundColor: '#FF6B00',
    },
  };

  const getRowStyle = (index: number) => {
    return index % 2 === 1 
      ? { ...styles.tableRow, ...styles.tableRowAlt }
      : styles.tableRow;
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header - Artisan Branding */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {artisan.logo_url && (
              <Image src={artisan.logo_url} style={styles.logo} />
            )}
            <Text style={styles.companyName}>{artisan.nom_societe}</Text>
            <Text style={styles.companyInfo}>{artisan.nom_artisan}</Text>
            <Text style={styles.companyInfo}>{artisan.adresse}</Text>
            <Text style={styles.companyInfo}>{artisan.code_postal} {artisan.ville}</Text>
            <Text style={styles.companyInfo}>SIRET: {artisan.siret}</Text>
            <Text style={styles.companyInfo}>Tel: {artisan.telephone}</Text>
            {artisan.email && (
              <Text style={styles.companyInfo}>Email: {artisan.email}</Text>
            )}
          </View>
          <View style={styles.headerRight}>
            <View style={styles.docInfo}>
              <Text style={styles.docTitle}>FACTURE</Text>
              <Text style={styles.docNumber}>{factureNumber}</Text>
              <Text style={styles.docDate}>Date: {formatDate(new Date().toISOString())}</Text>
              <Text style={styles.docDate}>Ref. Devis: {intervention.numero_devis}</Text>
            </View>
          </View>
        </View>

        {/* Client Info */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>Facture a</Text>
          <Text style={styles.clientName}>{intervention.client.nom}</Text>
          <Text style={styles.clientAddress}>{intervention.client.adresse}</Text>
          <Text style={styles.clientAddress}>
            {intervention.client.code_postal} {intervention.client.ville}
          </Text>
        </View>

        {/* Description */}
        <View style={{ marginBottom: 15 }}>
          <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#FF6B00', marginBottom: 8, textTransform: 'uppercase' }}>
            Prestations de main d oeuvre
          </Text>
        </View>

        {/* Table */}
        <View style={styles.table}>
          {/* Header */}
          <View style={headerOrangeStyle.header}>
            <Text style={styles.colDescription}>Description</Text>
            <Text style={styles.colQuantity}>Qte</Text>
            <Text style={styles.colPrice}>Prix U.</Text>
            <Text style={styles.colTVA}>TVA</Text>
            <Text style={styles.colTotalHT}>Total HT</Text>
            <Text style={styles.colTotalTTC}>Total TTC</Text>
          </View>

          {/* Rows */}
          {mainOeuvreLignes.map((ligne: LigneFacturation, index: number) => (
            <View key={ligne.id} style={getRowStyle(index)}>
              <Text style={styles.colDescription}>{ligne.description}</Text>
              <Text style={styles.colQuantity}>{ligne.quantite}</Text>
              <Text style={styles.colPrice}>{formatCurrency(ligne.prix_unitaire)}</Text>
              <Text style={styles.colTVA}>{ligne.tva}%</Text>
              <Text style={styles.colTotalHT}>{formatCurrency(ligne.total_ht)}</Text>
              <Text style={styles.colTotalTTC}>{formatCurrency(ligne.total_ttc)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total HT</Text>
            <Text style={styles.totalValue}>{formatCurrency(totalHT)}</Text>
          </View>
          <View style={headerOrangeStyle.grandTotal}>
            <Text style={styles.grandTotalLabel}>TOTAL TTC</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(totalTTC)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Facture a regler sous 30 jours.
          </Text>
          <Text style={styles.footerText}>
            {artisan.nom_societe} - SIRET: {artisan.siret}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
