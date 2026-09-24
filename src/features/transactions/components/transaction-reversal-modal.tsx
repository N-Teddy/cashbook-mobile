import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Palette } from '@/constants/theme';
import type { Transaction } from '@/features/transactions/types/transactions.types';

interface TransactionReversalModalProps {
  visible: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  isPending: boolean;
}

export function TransactionReversalModal({
  visible,
  transaction,
  onClose,
  onConfirm,
  isPending,
}: TransactionReversalModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!transaction) return null;

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError('Please provide a mandatory reason for reversing this transaction.');
      return;
    }
    setError(null);
    try {
      await onConfirm(reason.trim());
      setReason('');
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to reverse transaction.');
    }
  };

  const handleClose = () => {
    setReason('');
    setError(null);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.warningIcon}>
              <Ionicons name="alert-circle" size={24} color="#DC2626" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>Reverse Transaction</Text>
              <Text style={styles.subtitle}>
                Immutable ledger reversal for {Number(transaction.amount).toLocaleString()}{' '}
                {transaction.currency}
              </Text>
            </View>
          </View>

          <Text style={styles.noticeText}>
            Reversing will create an equal and opposite entry that restores account balances without
            deleting history.
          </Text>

          <Text style={styles.inputLabel}>REVERSAL REASON (REQUIRED)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Duplicate charge, Entered wrong amount..."
            placeholderTextColor={Palette.textMuted}
            value={reason}
            onChangeText={(text) => {
              setReason(text);
              if (error) setError(null);
            }}
            multiline
            numberOfLines={3}
            autoFocus
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleClose}
              disabled={isPending}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmBtn,
                (!reason.trim() || isPending) && styles.confirmBtnDisabled,
              ]}
              onPress={handleConfirm}
              disabled={!reason.trim() || isPending}
              activeOpacity={0.8}
            >
              {isPending ? (
                <ActivityIndicator size="small" color={Palette.white} />
              ) : (
                <Text style={styles.confirmBtnText}>Confirm Reversal</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    backgroundColor: Palette.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  warningIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  noticeText: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
    backgroundColor: Palette.warmCream,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Palette.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: 12,
    fontSize: 14,
    color: Palette.forestGreenDark,
    textAlignVertical: 'top',
    minHeight: 70,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  confirmBtn: {
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
});
