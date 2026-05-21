import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import {COLOR} from '../utils/Constants';
import Header from '../components/Common/Header';
import {useTranslation} from 'react-i18next';
import { IMAGES } from '../utils/SharedImages';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ChangePassword() {
  const { t } = useTranslation();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isConfirmValid, setIsConfirmValid] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const [newPwdVisible, setNewPwdVisible] = useState(false);
  const [confirmPwdVisible, setConfirmPwdVisible] = useState(false);

  const validatePassword = (pw: string): string[] => {
    const errs: string[] = [];
    if (pw.length === 0) errs.push('Should not be empty');
    if (pw.length < 10) errs.push('Should contain minimum 10 characters');
    if (!/[A-Z]/.test(pw)) errs.push('Should contain at least one uppercase letter');
    if (!/[a-z]/.test(pw)) errs.push('Should contain at least one lowercase letter');
    if (!/[0-9]/.test(pw)) errs.push('Should contain at least one digit');
    if (!/[!@#$%^*()_+=\[\]{};:/?]/.test(pw)) {
      errs.push('Should contain any of these special characters !@#$%^*()_+=\\[{\\]};:/?');
    }
    return errs;
  };

  useEffect(() => {
    setValidationErrors(validatePassword(newPassword));
  }, [newPassword]);

  useEffect(() => {
    setIsConfirmValid(confirmPassword.length > 0 && confirmPassword === newPassword);
  }, [confirmPassword, newPassword]);

  useEffect(() => {
    const hasRuleErrors = validationErrors.length > 0;
    const hasMismatch = confirmPassword.length > 0 && !isConfirmValid;
    setShowValidation(hasRuleErrors || hasMismatch);
  }, [validationErrors, confirmPassword, isConfirmValid]);

  const handleDiscard = () => {
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSaveChanges = () => {
    console.log('Saving new password…');
  };

  const canSave = !showValidation && newPassword.length > 0 && isConfirmValid;

  return (
<SafeAreaView style={styles.container}>
      <Header screenName={t('ChangePassword')} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.content}>
          {/* New Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}>
              {t('New password')}
            </Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
                placeholder={t('Enter new password')}
                placeholderTextColor="#A0A0A0"
                secureTextEntry={!newPwdVisible}
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setNewPwdVisible(v => !v)}
              >
                <Image
                  source={newPwdVisible ? IMAGES.Eye : IMAGES.EyeOff}
                  style={styles.eyeImage}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}>
              {t('Confirm new password')}
            </Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, { textAlign: I18nManager.isRTL ? 'right' : 'left' }]}
                placeholder={t('Confirm new password')}
                placeholderTextColor="#A0A0A0"
                secureTextEntry={!confirmPwdVisible}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setConfirmPwdVisible(v => !v)}
              >
                <Image
                  source={confirmPwdVisible ? IMAGES.Eye : IMAGES.EyeOff}
                  style={styles.eyeImage}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                canSave ? styles.saveButtonEnabled : styles.saveButtonDisabled,
              ]}
              onPress={handleSaveChanges}
              disabled={!canSave}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.saveButtonText,
                  canSave ? styles.saveButtonTextEnabled : styles.saveButtonTextDisabled,
                ]}
              >
                {t('Save')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Validation Box */}
          {showValidation && (
            <View style={styles.validationBox}>
              {validationErrors.map((err, i) => (
                <Text key={i} style={styles.errorText}>• {t(err)}</Text>
              ))}
              {confirmPassword.length > 0 && !isConfirmValid && (
                <Text style={styles.errorText}>• {t('Passwords do not match')}</Text>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1,backgroundColor:"#fff" },
  keyboardAvoidingView: { flex: 1 },
  content: { padding: 20, flex: 1,marginTop:30},
  inputContainer: { marginBottom: 16 },
  label: { marginBottom: 4, fontSize: 14, color: '#333' },
  inputWrapper: { position: 'relative' },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color:"#000"
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -12,
    padding: 4,
  },
  eyeImage: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: "flex-end",
    marginTop: 24,
  },
  discardButton: { paddingVertical: 10, paddingHorizontal: 20 },
  discardButtonText: { fontSize: 16, color: '#555' },
  saveButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 6 },
  saveButtonEnabled: { backgroundColor: COLOR.PRIMARY_BUTTON_COLOR },
  saveButtonDisabled: { backgroundColor: '#CCC' },
  saveButtonText: { fontSize: 16 },
  saveButtonTextEnabled: { color: '#FFF' },
  saveButtonTextDisabled: { color: '#888' },
  validationBox: {
    marginTop: 20,
    backgroundColor: '#ffecec',
    padding: 12,
    borderRadius: 6,
  },
  errorText: { color: '#c00', fontSize: 14, marginBottom: 4 },
});



// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   keyboardAvoidingView: {
//     flex: 1,
//   },
//   content: {
//     flex: 1,
//     paddingHorizontal: 24,
//     paddingTop: 40,
//     // justifyContent:"center"
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: '700',
//     color: '#1D1D1F',
//     marginBottom: 32,
//     textAlign: 'center',
//   },
//   inputContainer: {
//     marginBottom: 24,
//   },
//   inner: {
//     padding: 20,
//     justifyContent: 'center',
//   },
//   input: {
//     borderColor: '#ccc',
//     borderWidth: 1,
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     marginBottom: 12,
//     fontSize: 16,
//   },
//   validationBox: {
//     marginTop: 8,
//     backgroundColor: '#ffecec',
//     padding: 12,
//     borderRadius: 6,
//   },
//   errorText: {
//     color: '#c00',
//     fontSize: 14,
//     marginBottom: 4,
//   },
//   label: {
//     fontSize: 16,
//     fontWeight: '500',
//     color: '#6B7280',
//     marginBottom: 8,
//   },
//   inputWrapper: {
//     position: 'relative',
//   },
//   input: {
//     borderWidth: 1.5,
//     borderColor: '#E5E7EB',
//     borderRadius: 12,
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     fontSize: 16,
//     backgroundColor: '#FFFFFF',
//     color: '#1D1D1F',
//     paddingRight: 50,
//   },
//   inputValid: {
//     borderColor: '#34C759',
//     backgroundColor: '#F0FDF4',
//   },
//   inputInvalid: {
//     borderColor: '#EF4444',
//     backgroundColor: '#FEF2F2',
//   },
//   checkIcon: {
//     position: 'absolute',
//     right: 16,
//     top: '50%',
//     transform: [{ translateY: -10 }],
//   },
//   requirementsContainer: {
//     marginTop: 16,
//     padding: 16,
//     backgroundColor: '#F9FAFB',
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#E5E7EB',
//   },
//   requirementsTitle: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#374151',
//     marginBottom: 8,
//   },
//   requirement: {
//     fontSize: 14,
//     marginBottom: 4,
//   },
//   requirementMet: {
//     color: '#059669',
//   },
//   requirementNotMet: {
//     color: '#DC2626',
//   },
//   buttonContainer: {
//     flexDirection: 'row',
//     paddingHorizontal: 14,
//     paddingBottom: 14,
//     paddingTop: 16,
//     gap: 12,
//   },
//   discardButton: {
//     flex: 1,
//     paddingVertical: 16,
//     paddingHorizontal: 10,
//     borderRadius: 12,
//     borderWidth: 1.5,
//     borderColor: '#E5E7EB',
//     backgroundColor: '#FFFFFF',
//     alignItems: 'center',
//   },
//   discardButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#6B7280',
//   },
//   saveButton: {
//     flex: 1,
//     paddingVertical: 16,
//     paddingHorizontal: 24,
//     borderRadius: 12,
//     alignItems: 'center',
//   },
//   saveButtonEnabled: {
//     backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
//   },
//   saveButtonDisabled: {
//     backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
//   },
//   saveButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   saveButtonTextEnabled: {
//     color: '#FFFFFF',
//   },
//   saveButtonTextDisabled: {
//     color: '#9CA3AF',
//   },
// });