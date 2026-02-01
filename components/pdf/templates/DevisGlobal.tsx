'use client';

import { Document, Page, Text, View, Image } from '@react-pdf/renderer';
import { pdfStyles as styles } from '../styles';
import { Intervention, SocieteJoel, Artisan, LigneFacturation } from '@/types';

interface DevisGlobalProps {
  intervention: Intervention;
  joelInfo: SocieteJoel;
  artisan: Artisan;
}

export function DevisGlobal({ intervention, joelInfo, artisan }: DevisGlobalProps) {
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

  // Séparer les lignes par type
  const lignesMainOeuvre = intervention.lignes.filter(l => l.type === 'main_oeuvre');
  const lignesMateriel = intervention.lignes.filter(l => l.type === 'materiel');
  
  // Calculer les totaux pour chaque section
  // Main d'oeuvre : inclut les frais de mise en relation (cachés au client)
  const totalMainOeuvreHT = intervention.total_main_oeuvre_ht + intervention.total_frais_ht;
  const totalMainOeuvreTTC = lignesMainOeuvre.reduce((sum, l) => sum + l.total_ttc, 0) +
    intervention.lignes.filter(l => l.type === 'frais_relation').reduce((sum, l) => sum + l.total_ttc, 0);
  
  // Matériel
  const totalMaterielHT = intervention.total_materiel_ht;
  const totalMaterielTTC = lignesMateriel.reduce((sum, l) => sum + l.total_ttc, 0);
  
  // Total combiné
  const totalCombineHT = totalMainOeuvreHT + totalMaterielHT;
  const totalCombineTTC = totalMainOeuvreTTC + totalMaterielTTC;

  const getRowStyle = (index: number) => {
    return index % 2 === 1 
      ? { ...styles.tableRow, ...styles.tableRowAlt }
      : styles.tableRow;
  };

  // Vérifier si on a des lignes dans chaque section
  const hasMainOeuvre = lignesMainOeuvre.length > 0;
  const hasMateriel = lignesMateriel.length > 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header combiné */}
        <View style={styles.combinedHeader}>
          <Text style={styles.combinedTitle}>DEVIS</Text>
          <Text style={styles.combinedSubtitle}>Intervention groupée - Main d&apos;oeuvre et Fournitures</Text>
          <View style={styles.combinedDocInfo}>
            <Text style={styles.combinedDocNumber}>{intervention.numero_devis}</Text>
            <Text style={styles.combinedDocDate}>Date: {formatDate(intervention.date_creation)}</Text>
          </View>
        </View>

        {/* Client Info */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>Client</Text>
          <Text style={styles.clientName}>{intervention.client.nom}</Text>
          <Text style={styles.clientAddress}>{intervention.client.adresse}</Text>
          <Text style={styles.clientAddress}>
            {intervention.client.code_postal} {intervention.client.ville}
          </Text>
          {intervention.client.telephone && (
            <Text style={styles.clientAddress}>Tel: {intervention.client.telephone}</Text>
          )}
          {intervention.client.email && (
            <Text style={styles.clientAddress}>Email: {intervention.client.email}</Text>
          )}
        </View>

        {/* SECTION 1: DEVIS ARTISAN (Main d'oeuvre) */}
        {hasMainOeuvre && (
          <View style={styles.providerSection}>
            {/* Header Artisan */}
            <View style={{ ...styles.providerHeader, ...styles.providerHeaderArtisan }}>
              <View style={{ flexDirection: 'row', flex: 1 }}>
                {artisan.logo_url && (
                  <Image src={artisan.logo_url} style={styles.providerLogo} />
                )}
                <View style={styles.providerInfo}>
                  <Text style={{ ...styles.providerName, ...styles.providerNameArtisan }}>
                    {artisan.nom_societe}
                  </Text>
                  <Text style={styles.providerDetails}>{artisan.nom_artisan}</Text>
                  <Text style={styles.providerDetails}>{artisan.adresse}</Text>
                  <Text style={styles.providerDetails}>
                    {artisan.code_postal} {artisan.ville}
                  </Text>
                  <Text style={styles.providerDetails}>SIRET: {artisan.siret}</Text>
                </View>
              </View>
              <Text style={styles.providerLabel}>Main d&apos;oeuvre</Text>
            </View>

            {/* Table Main d'oeuvre */}
            <View style={styles.providerContent}>
              <View style={styles.table}>
                <View style={{ ...styles.tableHeader, backgroundColor: '#FF6B00' }}>
                  <Text style={styles.colDescription}>Description</Text>
                  <Text style={styles.colQuantity}>Qte</Text>
                  <Text style={styles.colPrice}>Prix U.</Text>
                  <Text style={styles.colTVA}>TVA</Text>
                  <Text style={styles.colTotalHT}>Total HT</Text>
                  <Text style={styles.colTotalTTC}>Total TTC</Text>
                </View>

                {lignesMainOeuvre.map((ligne: LigneFacturation, index: number) => (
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

              {/* Sous-total Artisan */}
              <View style={styles.subTotalSection}>
                <View style={styles.subTotalRow}>
                  <Text style={styles.subTotalLabel}>Sous-total HT</Text>
                  <Text style={styles.subTotalValue}>{formatCurrency(totalMainOeuvreHT)}</Text>
                </View>
                <View style={{ ...styles.subTotalTTCRow, ...styles.subTotalTTCRowArtisan }}>
                  <Text style={{ ...styles.subTotalTTCLabel, ...styles.subTotalTTCLabelArtisan }}>
                    Sous-total TTC
                  </Text>
                  <Text style={{ ...styles.subTotalTTCValue, ...styles.subTotalTTCValueArtisan }}>
                    {formatCurrency(totalMainOeuvreTTC)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Divider entre les deux sections */}
        {hasMainOeuvre && hasMateriel && (
          <View style={styles.sectionDivider} />
        )}

        {/* SECTION 2: DEVIS JOEL (Matériel) */}
        {hasMateriel && (
          <View style={styles.providerSection}>
            {/* Header Joel */}
            <View style={{ ...styles.providerHeader, ...styles.providerHeaderJoel }}>
              <View style={{ flexDirection: 'row', flex: 1 }}>
                {joelInfo.logo_url && (
                  <Image src={joelInfo.logo_url} style={styles.providerLogo} />
                )}
                <View style={styles.providerInfo}>
                  <Text style={{ ...styles.providerName, ...styles.providerNameJoel }}>
                    {joelInfo.nom}
                  </Text>
                  <Text style={styles.providerDetails}>{joelInfo.adresse}</Text>
                  <Text style={styles.providerDetails}>SIRET: {joelInfo.siret}</Text>
                  <Text style={styles.providerDetails}>Tel: {joelInfo.telephone}</Text>
                </View>
              </View>
              <Text style={styles.providerLabel}>Fournitures</Text>
            </View>

            {/* Table Matériel */}
            <View style={styles.providerContent}>
              <View style={styles.table}>
                <View style={{ ...styles.tableHeader, backgroundColor: '#00BFFF' }}>
                  <Text style={styles.colDescription}>Description</Text>
                  <Text style={styles.colQuantity}>Qte</Text>
                  <Text style={styles.colPrice}>Prix U.</Text>
                  <Text style={styles.colTVA}>TVA</Text>
                  <Text style={styles.colTotalHT}>Total HT</Text>
                  <Text style={styles.colTotalTTC}>Total TTC</Text>
                </View>

                {lignesMateriel.map((ligne: LigneFacturation, index: number) => (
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

              {/* Sous-total Joel */}
              <View style={styles.subTotalSection}>
                <View style={styles.subTotalRow}>
                  <Text style={styles.subTotalLabel}>Sous-total HT</Text>
                  <Text style={styles.subTotalValue}>{formatCurrency(totalMaterielHT)}</Text>
                </View>
                <View style={{ ...styles.subTotalTTCRow, ...styles.subTotalTTCRowJoel }}>
                  <Text style={{ ...styles.subTotalTTCLabel, ...styles.subTotalTTCLabelJoel }}>
                    Sous-total TTC
                  </Text>
                  <Text style={{ ...styles.subTotalTTCValue, ...styles.subTotalTTCValueJoel }}>
                    {formatCurrency(totalMaterielTTC)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* TOTAL GÉNÉRAL COMBINÉ */}
        <View style={styles.combinedTotalSection}>
          <Text style={styles.combinedTotalTitle}>Récapitulatif général</Text>
          
          {hasMainOeuvre && (
            <View style={styles.combinedTotalRow}>
              <Text style={styles.combinedTotalLabel}>Main d&apos;oeuvre ({artisan.nom_societe})</Text>
              <Text style={styles.combinedTotalValue}>{formatCurrency(totalMainOeuvreTTC)}</Text>
            </View>
          )}
          
          {hasMateriel && (
            <View style={styles.combinedTotalRow}>
              <Text style={styles.combinedTotalLabel}>Fournitures ({joelInfo.nom})</Text>
              <Text style={styles.combinedTotalValue}>{formatCurrency(totalMaterielTTC)}</Text>
            </View>
          )}
          
          <View style={styles.combinedGrandTotalRow}>
            <Text style={styles.combinedGrandTotalLabel}>TOTAL A PAYER TTC</Text>
            <Text style={styles.combinedGrandTotalValue}>{formatCurrency(totalCombineTTC)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Devis valable 30 jours. En cas d&apos;acceptation, merci de retourner ce document signe avec la mention &quot;Bon pour accord&quot;.
          </Text>
          <Text style={styles.footerText}>
            Ce devis regroupe les prestations de {artisan.nom_societe} et {joelInfo.nom}.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
