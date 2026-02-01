import { StyleSheet } from '@react-pdf/renderer';

export const pdfStyles = StyleSheet.create({
  // Page
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#333',
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#00BFFF',
  },
  headerLeft: {
    width: '50%',
  },
  headerRight: {
    width: '40%',
    alignItems: 'flex-end',
  },
  logo: {
    width: 80,
    height: 80,
    objectFit: 'contain',
    marginBottom: 10,
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00BFFF',
    marginBottom: 4,
  },
  companyInfo: {
    fontSize: 9,
    color: '#666',
    marginBottom: 2,
  },
  
  // Document Info
  docInfo: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    marginBottom: 20,
    borderRadius: 4,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  docNumber: {
    fontSize: 12,
    color: '#00BFFF',
    fontWeight: 'bold',
  },
  docDate: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  
  // Client Info
  clientSection: {
    marginBottom: 25,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#00BFFF',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  clientName: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  clientAddress: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  
  // Table
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#00BFFF',
    color: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 5,
    fontWeight: 'bold',
    fontSize: 9,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 8,
    paddingHorizontal: 5,
    fontSize: 9,
  },
  tableRowAlt: {
    backgroundColor: '#f8f9fa',
  },
  colDescription: {
    width: '40%',
  },
  colQuantity: {
    width: '10%',
    textAlign: 'center',
  },
  colPrice: {
    width: '15%',
    textAlign: 'right',
  },
  colTVA: {
    width: '10%',
    textAlign: 'center',
  },
  colTotalHT: {
    width: '12.5%',
    textAlign: 'right',
  },
  colTotalTTC: {
    width: '12.5%',
    textAlign: 'right',
  },
  
  // Totals
  totalsSection: {
    marginLeft: 'auto',
    width: '40%',
    marginTop: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  totalLabel: {
    fontSize: 10,
    color: '#666',
  },
  totalValue: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    backgroundColor: '#00BFFF',
    color: '#fff',
    paddingHorizontal: 10,
    marginTop: 5,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  grandTotalValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  footerText: {
    fontSize: 8,
    color: '#999',
    textAlign: 'center',
  },
  
  // Badge for line type
  badge: {
    fontSize: 7,
    color: '#fff',
    backgroundColor: '#00BFFF',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
    marginBottom: 2,
  },
  badgeOrange: {
    backgroundColor: '#FF6B00',
  },
  badgePurple: {
    backgroundColor: '#8B5CF6',
  },
  
  // === DEVIS COMBINÉ - Nouveaux styles ===
  
  // Section Provider (Artisan ou Joel)
  providerSection: {
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    overflow: 'hidden',
  },
  providerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  providerHeaderArtisan: {
    backgroundColor: '#FFF5EB',
    borderBottomColor: '#FF6B00',
  },
  providerHeaderJoel: {
    backgroundColor: '#E6F9FF',
    borderBottomColor: '#00BFFF',
  },
  providerLogo: {
    width: 50,
    height: 50,
    objectFit: 'contain',
  },
  providerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  providerName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  providerNameArtisan: {
    color: '#FF6B00',
  },
  providerNameJoel: {
    color: '#00BFFF',
  },
  providerDetails: {
    fontSize: 8,
    color: '#666',
    marginBottom: 1,
  },
  providerLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#999',
    textTransform: 'uppercase',
    textAlign: 'right',
  },
  providerContent: {
    padding: 15,
  },
  
  // Sub-total section (pour chaque provider)
  subTotalSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  subTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  subTotalLabel: {
    fontSize: 10,
    color: '#666',
  },
  subTotalValue: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  subTotalTTCRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    marginTop: 4,
  },
  subTotalTTCRowArtisan: {
    backgroundColor: '#FFF5EB',
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  subTotalTTCRowJoel: {
    backgroundColor: '#E6F9FF',
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  subTotalTTCLabel: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  subTotalTTCLabelArtisan: {
    color: '#FF6B00',
  },
  subTotalTTCLabelJoel: {
    color: '#00BFFF',
  },
  subTotalTTCValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  subTotalTTCValueArtisan: {
    color: '#FF6B00',
  },
  subTotalTTCValueJoel: {
    color: '#00BFFF',
  },
  
  // Section divider
  sectionDivider: {
    marginVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    borderStyle: 'dashed',
  },
  
  // Combined total (grand total des deux devis)
  combinedTotalSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#333',
    borderRadius: 6,
  },
  combinedTotalTitle: {
    fontSize: 10,
    color: '#aaa',
    textTransform: 'uppercase',
    marginBottom: 10,
    textAlign: 'center',
  },
  combinedTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  combinedTotalLabel: {
    fontSize: 10,
    color: '#ccc',
  },
  combinedTotalValue: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  combinedGrandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#00FF88',
  },
  combinedGrandTotalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00FF88',
  },
  combinedGrandTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00FF88',
  },
  
  // Document header for combined devis
  combinedHeader: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#333',
  },
  combinedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  combinedSubtitle: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  combinedDocInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  combinedDocNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#00BFFF',
    marginRight: 20,
  },
  combinedDocDate: {
    fontSize: 10,
    color: '#666',
  },
});
