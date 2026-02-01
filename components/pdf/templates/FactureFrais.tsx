'use client';

import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
import { pdfStyles as styles } from '../styles';
import { Intervention, SocieteJoel, Artisan, LigneFacturation } from '@/types';

interface FactureFraisProps {
  intervention: Intervention;
  joelInfo: SocieteJoel;
  artisan: Artisan;
  factureNumber: string;
}

export function FactureFrais({ intervention, joelInfo, artisan, factureNumber }: FactureFraisProps) {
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

  // Filter only frais_relation lines
  const fraisLignes = intervention.lignes.filter(l => l.type === 'frais_relation');
  const totalHT = fraisLignes.reduce((sum, l) => sum + l.total_ht, 0);
  const totalTTC = fraisLignes.reduce((sum, l) => sum + l.total_ttc, 0);

  const purpleStyles = {
    header: {
      ...styles.tableHeader,
      backgroundColor: '#8B5CF6',
    },
    grandTotal: {
      ...styles.grandTotalRow,
      backgroundColor: '#8B5CF6',
    },
    title: {
      fontSize: 11,
      fontWeight: 'bold' as const,
      color: '#8B5CF6',
      marginBottom: 8,
      textTransform: 'uppercase' as const,
    },
    docTitle: {
      ...styles.docTitle,
      color: '#8B5CF6',
    },
    docNumber: {
      ...styles.docNumber,
      color: '#8B5CF6',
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
              <Text style={purpleStyles.docTitle}>FACTURE FRAIS</Text>
              <Text style={purpleStyles.docNumber}>{factureNumber}</Text>
              <Text style={styles.docDate}>Date: {formatDate(new Date().toISOString())}</Text>
              <Text style={styles.docDate}>Ref. Devis: {intervention.numero_devis}</Text>
            </View>
          </View>
        </View>

        {/* Artisan Info - Destinataire de la facture */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>Facture a</Text>
          <Text style={styles.clientName}>{artisan.nom_societe}</Text>
          <Text style={styles.clientAddress}>{artisan.nom_artisan}</Text>
          <Text style={styles.clientAddress}>{artisan.adresse}</Text>
          <Text style={styles.clientAddress}>
            {artisan.code_postal} {artisan.ville}
          </Text>
          <Text style={styles.clientAddress}>SIRET: {artisan.siret}</Text>
          {artisan.email && (
            <Text style={styles.clientAddress}>Email: {artisan.email}</Text>
          )}
        </View>

        {/* Description */}
        <View style={{ marginBottom: 15 }}>
          <Text style={purpleStyles.title}>
            Commission - Frais de mise en relation
          </Text>
          <Text style={{ fontSize: 9, color: '#666', marginTop: 5 }}>
            Commission de 30% sur la main d oeuvre pour la mise en relation avec le client.
          </Text>
          <Text style={{ fontSize: 9, color: '#666', marginTop: 3 }}>
            Ref. Intervention: {intervention.numero_devis} - Client: {intervention.client.nom}
          </Text>
        </View>

        {/* Table */}
        <View style={styles.table}>
          {/* Header */}
          <View style={purpleStyles.header}>
            <Text style={styles.colDescription}>Description</Text>
            <Text style={styles.colQuantity}>Qte</Text>
            <Text style={styles.colPrice}>Prix U.</Text>
            <Text style={styles.colTVA}>TVA</Text>
            <Text style={styles.colTotalHT}>Total HT</Text>
            <Text style={styles.colTotalTTC}>Total TTC</Text>
          </View>

          {/* Rows */}
          {fraisLignes.map((ligne: LigneFacturation, index: number) => (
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
          <View style={purpleStyles.grandTotal}>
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
