import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, StyleSheet, TouchableOpacity, Switch, useColorScheme, Modal, ScrollView, Alert 
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from './theme'; 
import Footer from './footer';
import { handleBackupData, restoreData } from './backup';

export default function Settings() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [isEnabled, setIsEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [verificationInput, setVerificationInput] = useState('');
  const [error, setError] = useState('');
  
  const [selectedFont, setSelectedFont] = useState('IndieFlower_400Regular');
  const [selectedExportTheme, setSelectedExportTheme] = useState('scrapbook');

  useEffect(() => {
    const loadSettings = async () => {
      const savedPass = await SecureStore.getItemAsync('user_journal_password');
      setIsEnabled(!!savedPass);

      const savedFont = await SecureStore.getItemAsync('export_font');
      if (savedFont) setSelectedFont(savedFont);

      const savedTheme = await SecureStore.getItemAsync('export_theme');
      if (savedTheme) setSelectedExportTheme(savedTheme);
    };
    loadSettings();
  }, []);

  const changeFont = async (fontName: string) => {
    setSelectedFont(fontName);
    await SecureStore.setItemAsync('export_font', fontName);
  };

  const changeExportTheme = async (themeName: string) => {
    setSelectedExportTheme(themeName);
    await SecureStore.setItemAsync('export_theme', themeName);
  };

  const handleTogglePasscode = async (value: boolean) => {
    if (!value) {
      setModalVisible(true);
    } else {
      setIsEnabled(true);
      setIsChanging(true);
    }
  };

  const verifyAndDisable = async () => {
    const saved = await SecureStore.getItemAsync('user_journal_password');
    if (verificationInput === saved) {
      await SecureStore.deleteItemAsync('user_journal_password');
      setIsEnabled(false);
      setPin('');
      setModalVisible(false);
      setVerificationInput('');
      setError('');
    } else {
      setError("Incorrect PIN. Please try again.");
      setVerificationInput('');
    }
  };

  const savePin = async () => {
    if (pin.length < 4) {
      alert("Please use at least 4 digits.");
      return;
    }
    await SecureStore.setItemAsync('user_journal_password', pin);
    setIsChanging(false);
    setPin('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView style={{ flex: 1 }}>
        <View style={[styles.header]}>
          <Text style={[styles.headerTitle, { color: theme.title }]}>Settings</Text>
        </View>

        {/* --- Passcode Section --- */}
        <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.row}>
            <View>
              <Text style={[styles.rowTitle, { color: theme.title }]}>Passcode Lock</Text>
              <Text style={[styles.rowSubtitle, { color: theme.subtext }]}>Secure your journal entries</Text>
            </View>
            <Switch
              value={isEnabled}
              onValueChange={handleTogglePasscode}
              trackColor={{ false: "#DDD", true: theme.submit }}
            />
          </View>
          {isEnabled && (
            <View style={[styles.editArea, { borderTopColor: theme.border }]}>
              {isChanging ? (
                <>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
                    placeholder="New PIN"
                    placeholderTextColor={theme.subtext}
                    value={pin}
                    onChangeText={setPin}
                    keyboardType="numeric"
                    maxLength={6}
                    secureTextEntry
                  />
                  <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.submit }]} onPress={savePin}>
                    <Text style={styles.saveBtnText}>Save Passcode</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity style={[styles.changeBtn, { borderColor: theme.title }]} onPress={() => setIsChanging(true)}>
                  <Text style={[styles.changeBtnText, { color: theme.title }]}>Change Passcode</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

      {/* --- Data Backup Section --- */}
      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.rowTitle, { color: theme.title }]}>Data Backup & Restore</Text>
        <Text style={[styles.rowSubtitle, { color: theme.subtext,marginTop:5}]}>
          Manage your data backups and restoration.
        </Text>
        <Text style={{ color: '#ff4444', fontSize: 11, marginBottom: 10 }}>
          Warning: Restoring will overwrite existing data.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity 
            style={[styles.saveBtn, { backgroundColor: theme.submit, flex: 1 }]} 
            onPress={handleBackupData}
          >
            <Text style={styles.saveBtnText}>Backup</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.saveBtn, { backgroundColor: theme.border, flex: 1 }]} 
            onPress={restoreData}
          >
          <Text style={[styles.saveBtnText, { color: theme.title }]}>Restore</Text>
          </TouchableOpacity>
        </View> </View>

        <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.rowTitle, { color: theme.title }]}>Export Theme</Text>
          <View style={{ flexDirection: 'row', gap: 10,marginTop:10 }}>
            {['modern', 'minimalist', 'scrapbook'].map((t) => (
              <TouchableOpacity 
                key={t}
                onPress={() => changeExportTheme(t)}
                style={[
                  styles.optionBox, 
                  { borderColor: selectedExportTheme === t ? theme.submit : theme.border }
                ]}
              >
                <Text style={{ color: theme.text, fontSize: 12, textTransform: 'capitalize', fontWeight: selectedExportTheme === t ? 'bold' : 'normal' }}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.rowTitle, { color: theme.title }]}>Export Font Style</Text>
          <View style={{ flexDirection: 'row',gap: 10,marginTop:10 }}>
            {['IndieFlower_400Regular', 'ComicNeue_400Regular', 'Caveat_400Regular'].map((f) => (
              <TouchableOpacity 
                key={f}
                onPress={() => changeFont(f)}
                style={[
                  styles.optionBox, 
                  { borderColor: selectedFont === f ? theme.submit : theme.border }
                ]}
              >
                <Text style={{ fontFamily: f, color: theme.text }}>Abc</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* --- Verification Modal --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.title }]}>Verify Identity</Text>
            <Text style={[styles.modalSub, { color: theme.subtext }]}>Enter current PIN to disable lock</Text>
            
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border, marginTop: 10 }]}
              value={verificationInput}
              onChangeText={(val) => { setVerificationInput(val); setError(''); }}
              placeholder="Enter PIN"
              placeholderTextColor={theme.subtext}
              keyboardType="numeric"
              secureTextEntry
              autoFocus
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalBtn, { flex: 1 }]} 
                onPress={() => { setModalVisible(false); setVerificationInput(''); setError(''); }}
              >
                <Text style={{ color: theme.subtext, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, { flex: 2, backgroundColor: theme.submit, borderRadius: 8 }]} 
                onPress={verifyAndDisable}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginLeft: 15, paddingHorizontal: 20, paddingVertical: 10 },
  section: { marginTop: 10, padding: 20, borderRadius: 10, marginHorizontal: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSubtitle: { fontSize: 13 },
  editArea: { marginTop: 20, borderTopWidth: 1, paddingTop: 20 },
  input: { padding: 15, borderRadius: 8, fontSize: 18, marginBottom: 15, textAlign: 'center', borderWidth: 1 },
  saveBtn: { padding: 15, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  changeBtn: { borderWidth: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  changeBtnText: { fontWeight: '600' },
  optionBox: {padding: 10,borderWidth: 2,borderRadius: 8,flex: 1,alignItems: 'center',justifyContent: 'center',height: 50,},
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', padding: 25, borderRadius: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  modalSub: { fontSize: 14, textAlign: 'center', marginBottom: 15 },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'center' },
  modalBtn: { paddingVertical: 12, alignItems: 'center' },
  errorText: { color: '#f36161ff', fontSize: 12, textAlign: 'center', marginBottom: 10 },
});