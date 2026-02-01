'use client';

import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
import { pdfStyles as styles } from '../styles';
import { Intervention, SocieteJoel, LigneFacturation } from '@/types';

interface FactureMaterielProps {
  intervention: Intervention;
  joelInfo: SocieteJoel;
  factureNumber: string;
}

export function FactureMateriel({ intervention, joelInfo, factureNumber }: FactureMaterielProps) {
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

  // Filter only materiel lines
  const materielLignes = intervention.lignes.filter(l => l.type === 'materiel');
  const totalHT = materielLignes.reduce((sum, l) => sum + l.total_ht, 0);
  const totalTTC = materielLignes.reduce((sum, l) => sum + l.total_ttc, 0);

  const getRowStyle = (index: number) => {
    return index % 2 === 1 
      ? { ...styles.tableRow, ...styles.tableRowAlt }
      : styles.tableRow;
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header - Joel Branding */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {joelInfo.logo_url && (
              <Image src={joelInfo.logo_url} style={styles.logo} />
            )}
            <Text style={styles.companyName}>{joelInfo.nom}</Text>
            <Text style={styles.companyInfo}>{joelInfo.adresse}</Text>
            <Text style={styles.companyInfo}>SIRET: {joelInfo.siret}</Text>
            <Text style={styles.companyInfo}>Tel: {joelInfo.telephone}</Text>
            <Text style={styles.companyInfo}>Email: {joelInfo.email}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.docInfo}>
              <Text style={styles.docTitle}>FACTURE MATERIEL</Text>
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
          <Text style={styles.sectionTitle}>
            Fourniture de materiel
          </Text>
        </View>

        {/* Table */}
        <View style={styles.table}>
          {/* Header */}
          <View style={styles.tableHeader}>
            <Text style={styles.colDescription}>Description</Text>
            <Text style={styles.colQuantity}>Qte</Text>
            <Text style={styles.colPrice}>Prix U.</Text>
            <Text style={styles.colTVA}>TVA</Text>
            <Text style={styles.colTotalHT}>Total HT</Text>
            <Text style={styles.colTotalTTC}>Total TTC</Text>
          </View>

          {/* Rows */}
          {materielLignes.map((ligne: LigneFacturation, index: number) => (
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
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>TOTAL TTC</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(totalTTC)}</Text>
          </View>
        </View>

        {/* Payment Info */}
        {joelInfo.iban && (
          <View style={{ marginTop: 30, padding: 15, backgroundColor: '#f8f9fa', borderRadius: 4 }}>
            <Text style={styles.sectionTitle}>Informations de paiement</Text>
            <Text style={{ fontSize: 9, marginTop: 5 }}>IBAN: {joelInfo.iban}</Text>
            {joelInfo.bic && <Text style={{ fontSize: 9 }}>BIC: {joelInfo.bic}</Text>}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Facture a regler sous 30 jours.
          </Text>
          <Text style={styles.footerText}>
            {joelInfo.nom} - SIRET: {joelInfo.siret}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
