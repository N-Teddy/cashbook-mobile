import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { normalizeApiUrl, testApiConnection } from '@/config/api-url.service';
import { ENV } from '@/config/env.config';
import { Palette, Spacing } from '@/constants/theme';

interface ServerUrlModalProps {
  visible: boolean;
  currentUrl: string;
  isFirstRun?: boolean;
  onSave: (url: string) => Promise<void>;
  onClose?: () => void;
}

export function ServerUrlModal({
  visible,
  currentUrl,
  isFirstRun = false,
  onSave,
  onClose,
}: ServerUrlModalProps) {
  const [url, setUrl] = useState(currentUrl);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'idle' | 'success' | 'error';
    message: string;
  }>({ status: 'idle', message: '' });

  useEffect(() => {
    if (visible) {
      setUrl(currentUrl || '');
      setTestResult({ status: 'idle', message: '' });
      setIsTesting(false);
    }
  }, [visible, currentUrl]);

  const handleUseLocalhost = () => {
    setUrl('http://localhost:3000/api/v1');
    setTestResult({ status: 'idle', message: '' });
  };

  const handleTestAndSave = async (forceSave = false) => {
    const trimmed = url.trim();
    if (!trimmed) {
      setTestResult({
        status: 'error',
        message: 'Please enter a valid URL or IP address.',
      });
      return;
    }

    const normalized = normalizeApiUrl(trimmed);

    if (forceSave) {
      await onSave(normalized);
      if (onClose) onClose();
      return;
    }

    setIsTesting(true);
    setTestResult({ status: 'idle', message: 'Testing backend connectivity...' });

    try {
      const res = await testApiConnection(normalized);
      if (res.success) {
        setTestResult({
          status: 'success',
          message: res.message,
        });
        setTimeout(async () => {
          await onSave(normalized);
          if (onClose) onClose();
        }, 500);
      } else {
        setTestResult({
          status: 'error',
          message: res.message,
        });
      }
    } catch (err: any) {
      setTestResult({
        status: 'error',
        message: err.message || 'Connection test failed.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleUseDefault = async () => {
    await onSave(ENV.apiUrl);
    if (onClose) onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose ? onClose : () => {}}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableWithoutFeedback onPress={onClose && !isFirstRun ? onClose : undefined}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <Ionicons name="server" size={24} color={Palette.forestGreen} />
            </View>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>Backend Connection</Text>
              <Text style={styles.subtitle}>
                {isFirstRun
                  ? 'Connect to your local backend server'
                  : 'Update backend API base URL'}
              </Text>
            </View>
            {onClose && !isFirstRun && (
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={12}>
                <Ionicons name="close" size={20} color={Palette.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Explanation Tip */}
          <View style={styles.tipBox}>
            <Ionicons
              name="bulb-outline"
              size={16}
              color={Palette.amberDark}
              style={styles.tipIcon}
            />
            <Text style={styles.tipText}>
              Testing with ngrok? Paste your forwarding URL (e.g.{' '}
              <Text style={styles.tipBold}>https://xxxx.ngrok-free.app</Text>).
            </Text>
          </View>

          {/* Input Box */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>SERVER BASE URL</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={url}
                onChangeText={(val) => {
                  setUrl(val);
                  if (testResult.status !== 'idle') {
                    setTestResult({ status: 'idle', message: '' });
                  }
                }}
                placeholder="https://your-ngrok.ngrok-free.app"
                placeholderTextColor={Palette.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              {url.length > 0 && (
                <TouchableOpacity onPress={() => setUrl('')} style={styles.clearBtn} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={Palette.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Quick preset buttons */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickBtn} onPress={handleUseLocalhost}>
              <Ionicons name="laptop-outline" size={14} color={Palette.forestGreen} />
              <Text style={styles.quickBtnText}>Localhost (:3000)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickBtn} onPress={handleUseDefault}>
              <Ionicons name="refresh-outline" size={14} color={Palette.textSecondary} />
              <Text style={[styles.quickBtnText, { color: Palette.textSecondary }]}>Default</Text>
            </TouchableOpacity>
          </View>

          {/* Status Message */}
          {testResult.message ? (
            <View
              style={[
                styles.resultBanner,
                testResult.status === 'success'
                  ? styles.resultSuccess
                  : testResult.status === 'error'
                    ? styles.resultError
                    : styles.resultPending,
              ]}
            >
              <Ionicons
                name={
                  testResult.status === 'success'
                    ? 'checkmark-circle'
                    : testResult.status === 'error'
                      ? 'alert-circle'
                      : 'hourglass-outline'
                }
                size={16}
                color={
                  testResult.status === 'success'
                    ? Palette.success
                    : testResult.status === 'error'
                      ? Palette.danger
                      : Palette.amberDark
                }
              />
              <Text
                style={[
                  styles.resultText,
                  testResult.status === 'success'
                    ? { color: Palette.success }
                    : testResult.status === 'error'
                      ? { color: Palette.danger }
                      : { color: Palette.forestGreen },
                ]}
              >
                {testResult.message}
              </Text>
            </View>
          ) : null}

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            {testResult.status === 'error' && (
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => handleTestAndSave(true)}>
                <Text style={styles.secondaryBtnText}>Save Anyway</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, isTesting && { opacity: 0.7 }]}
              onPress={() => handleTestAndSave(false)}
              disabled={isTesting}
            >
              {isTesting ? (
                <View style={styles.btnRow}>
                  <ActivityIndicator size="small" color={Palette.white} />
                  <Text style={styles.primaryBtnText}>Connecting...</Text>
                </View>
              ) : (
                <View style={styles.btnRow}>
                  <Ionicons name="flash-outline" size={18} color={Palette.white} />
                  <Text style={styles.primaryBtnText}>Test & Connect</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {isFirstRun && (
            <TouchableOpacity style={styles.skipBtn} onPress={handleUseDefault}>
              <Text style={styles.skipBtnText}>Skip for now (use default URL)</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 38, 35, 0.65)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Palette.white,
    borderRadius: 24,
    padding: Spacing.five,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: Spacing.one,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Palette.amberLight,
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    borderWidth: 1,
    borderColor: '#F3E5D8',
  },
  tipIcon: {
    marginRight: Spacing.two,
    marginTop: 1,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: Palette.forestGreen,
    lineHeight: 17,
  },
  tipBold: {
    fontWeight: '700',
  },
  inputContainer: {
    marginBottom: Spacing.two,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: Spacing.one,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.warmCream,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreen,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: Spacing.one,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  quickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  resultSuccess: {
    backgroundColor: '#E8F5E9',
  },
  resultError: {
    backgroundColor: '#FFEBEE',
  },
  resultPending: {
    backgroundColor: Palette.amberLight,
  },
  resultText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: Palette.forestGreen,
    borderRadius: 14,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: Palette.amberLight,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    borderRadius: 14,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
  skipBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.three,
    paddingVertical: Spacing.one,
  },
  skipBtnText: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});
