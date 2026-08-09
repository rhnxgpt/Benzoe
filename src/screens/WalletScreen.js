import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function WalletScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();

  const TRANSACTIONS = [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Benzoe Wallet
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* CENTERED WALLET BALANCE (₹0.00) */}
        <View style={styles.centeredBalanceContainer}>
          <Text style={styles.balanceLabel}>TOTAL BENZOE BALANCE</Text>
          <Text style={[styles.balanceAmountText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            ₹0<Text style={styles.decimalText}>.00</Text>
          </Text>

          {/* ADD MONEY BUTTON CENTERED (WITHDRAW BUTTON REMOVED) */}
          <View style={styles.centeredActionWrapper}>
            <TouchableOpacity style={styles.primaryActionBtnCenter} activeOpacity={0.85}>
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={styles.primaryActionText}>Add Money</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4 SMALL MINIMAL TABS (ALL ₹0) */}
        <View style={styles.subTabsGrid}>
          <View style={[styles.subTabItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}>
            <Text style={[styles.subTabValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹0</Text>
            <Text style={styles.subTabLabel}>Refunds</Text>
          </View>

          <View style={[styles.subTabItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}>
            <Text style={[styles.subTabValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹0</Text>
            <Text style={styles.subTabLabel}>Savings</Text>
          </View>

          <View style={[styles.subTabItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}>
            <Text style={[styles.subTabValue, { color: isDarkMode ? '#FFF' : '#121212' }]}>₹0</Text>
            <Text style={styles.subTabLabel}>Rewards</Text>
          </View>

          <TouchableOpacity
            style={[styles.subTabItem, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FAFAFA' }]}
            onPress={() => navigation.navigate('ReferAndEarn')}
            activeOpacity={0.8}
          >
            <Text style={[styles.subTabValue, { color: '#FF3D00' }]}>₹0</Text>
            <Text style={styles.subTabLabel}>Refer & Earn</Text>
          </TouchableOpacity>
        </View>

        {/* TRANSACTIONS SECTION - EMPTY */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionHeaderLabel}>TRANSACTION HISTORY</Text>

          {TRANSACTIONS.length === 0 ? (
            <View style={[styles.emptyTxContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
              <View style={styles.emptyIconCircle}>
                <Feather name="credit-card" size={28} color="#999999" />
              </View>
              <Text style={[styles.emptyTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
                No Transactions Yet
              </Text>
              <Text style={styles.emptySub}>
                Your wallet additions, doctor queue refunds, and referral cashbacks will appear here.
              </Text>
            </View>
          ) : null}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },

  /* CENTERED BALANCE */
  centeredBalanceContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  balanceAmountText: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  decimalText: {
    fontSize: 24,
    color: '#888888',
    fontWeight: '500',
  },
  centeredActionWrapper: {
    marginTop: 20,
    alignItems: 'center',
  },
  primaryActionBtnCenter: {
    height: 46,
    paddingHorizontal: 28,
    borderRadius: 23,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  /* 4 SMALL SUB TABS */
  subTabsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  subTabItem: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  subTabValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  subTabLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#777777',
    marginTop: 2,
  },

  /* TRANSACTIONS */
  transactionsSection: {
    gap: 12,
  },
  sectionHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#999999',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  emptyTxContainer: {
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12,
    color: '#777777',
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 17,
  },
});
