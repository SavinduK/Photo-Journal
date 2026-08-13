import React, { useMemo, useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ActivityIndicator, useColorScheme, Modal, 
  Image, Pressable, Dimensions, ScrollView, Alert 
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useRouter } from "expo-router";
import { Directory, File, Paths } from 'expo-file-system';
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Colors } from './theme';
import Footer from './footer';

const { width, height } = Dimensions.get('window');


// Helper to format date strings for the calendar logic
const formatToCalendarDate = (dateStr: string) => {
  const months: { [key: string]: string } = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
  };
  const parts = dateStr.toLowerCase().split(' ');
  if (parts.length < 3) return "";
  const [day, month, year] = parts;
  return `${year}-${months[month]}-${day.padStart(2, '0')}`;
};

export default function Analytics() {
  const router = useRouter();
  const theme = Colors[useColorScheme() ?? 'light'];
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentViewDate, setCurrentViewDate] = useState(new Date());
  
  // Export States
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Selection States
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedDateEntries, setSelectedDateEntries] = useState<any[]>([]);
  const [selectedEntryForModal, setSelectedEntryForModal] = useState<any>(null);

  const rootDir = Paths.document.uri + "App/";

  useEffect(() => { loadEntries(); }, []);

  const loadEntries = async () => {
    try {
      const dir = new Directory(rootDir);
      const items = dir.list();
      const parsed = await Promise.all(
        items.filter(i => !(i instanceof Directory)).map(async (file) => {
          if (file instanceof File && file.extension =='.json') {
            const content = await file.text();
            return { uri: file.uri, json: JSON.parse(content) };
          }
        })
      );
      setEntries(parsed.filter(Boolean) as any[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Logic to export the currently viewed month as PDF
  const exportMonthToPDF = async () => {
    const viewYear = currentViewDate.getFullYear();
    const viewMonth = currentViewDate.getMonth();

    // 1. Filter entries for the visible month
    const filteredEntries = entries.filter(entry => {
      const entryCalDate = formatToCalendarDate(entry.json.date);
      const [y, m] = entryCalDate.split('-');
      return parseInt(y) === viewYear && parseInt(m) === (viewMonth + 1);
    });

    if (filteredEntries.length === 0) {
      Alert.alert("No Entries", "There are no entries to export for this month.");
      return;
    }

    setIsExporting(true);
    setExportProgress(0);

    try {
      const base64Images: string[] = [];
      // Sort chronologically by the ID (timestamp)
      const sorted = filteredEntries.sort((a, b) => a.json.id - b.json.id);

      for (let i = 0; i < sorted.length; i++) {
        setExportProgress(Math.round(((i + 1) / sorted.length) * 100));
        const paths = sorted[i].json.templateImages || [];
        for(let imagePath of paths){
          if (imagePath) {
          const file = new File(imagePath);
          const base64 = await file.base64();
          if (base64) {
            base64Images.push(`data:image/jpeg;base64,${base64}`);
          }}
        }}

      const htmlContent = `
        <html>
          <head>
            <style>
              @page { margin: 0; size: A4; }
              body { margin: 0; padding: 0; }
              .page {
                width: 100%;
                height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                page-break-after: always;
              }
              img { width: 100%; height: 100%; object-fit: contain; }
            </style>
          </head>
          <body>
            ${base64Images.map(img => `<div class="page"><img src="${img}" /></div>`).join('')}
          </body>
        </html>
      `;

      const { uri: pdfUri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(pdfUri, { UTI: '.pdf', mimeType: 'application/pdf' });

    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to generate PDF export.");
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const monthStats = useMemo(() => {
    const viewYear = currentViewDate.getFullYear();
    const viewMonth = currentViewDate.getMonth();
    const totalDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    
    const uniqueDaysWithEntries = new Set(entries.filter(entry => {
      const entryCalDate = formatToCalendarDate(entry.json.date);
      const [y, m] = entryCalDate.split('-');
      return parseInt(y) === viewYear && parseInt(m) === (viewMonth + 1);
    }).map(entry => entry.json.date)).size;

    const percentage = Math.round((uniqueDaysWithEntries / totalDaysInMonth) * 100);
    return { completedInMonth: uniqueDaysWithEntries, totalDaysInMonth, percentage };
  }, [entries, currentViewDate]);

  const markedDates = useMemo(() => {
    const marks: any = {};
    entries.forEach(entry => {
      const calendarKey = formatToCalendarDate(entry.json.date);
      if (!marks[calendarKey]) {
        marks[calendarKey] = {
          customStyles: {
            container: { backgroundColor: '#C8E6C9', borderRadius: 20, elevation: 2 },
            text: { color: '#1B5E20', fontWeight: 'bold' }
          },
          dayEntries: []
        };
      }
      marks[calendarKey].dayEntries.push(entry);
    });

    if (selectedDate) {
      marks[selectedDate] = { ...marks[selectedDate], selected: true, selectedColor: '#4CAF50' };
    }
    return marks;
  }, [entries, selectedDate]);

  if (loading) return <ActivityIndicator style={{ flex: 1, marginTop: 50 }} />;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Export Progress Overlay */}
      {isExporting && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Generating PDF: {exportProgress}%</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: theme.title }]}>Journal Tracker</Text>
            <Pressable 
              onPress={exportMonthToPDF}
              style={[styles.exportBtnHeader, { backgroundColor: theme.card }]}
            >
              <FontAwesome5 name="file-export" size={22} color={theme.icon} />
            </Pressable>
          </View>

          <View style={[styles.statsCard, { backgroundColor: theme.card }]}>
            <View style={styles.statsRow}>
              <Text style={[styles.statsText, { color: theme.text }]}>
                {monthStats.completedInMonth} / {monthStats.totalDaysInMonth} Days
              </Text>
              <Text style={{ color: theme.subtext }}>{monthStats.percentage}%</Text>
            </View>
            <View style={styles.progressBase}>
              <View style={[styles.progressFill, { width: `${monthStats.percentage}%` }]} />
            </View>
          </View>
        </View>

        <Calendar
          markingType={'custom'}
          markedDates={markedDates}
          onMonthChange={(month: any) => {
            setCurrentViewDate(new Date(month.year, month.month - 1, 1));
            setSelectedDateEntries([]);
            setSelectedDate(null);
          }}
          theme={{
            calendarBackground: theme.background,
            monthTextColor: theme.title,
            dayTextColor: theme.text,
            textDisabledColor: '#d9e1e8',
            arrowColor: '#4CAF50',
            selectedDayBackgroundColor: '#4CAF50',
          }}
          onDayPress={(day: any) => {
            setSelectedDate(day.dateString);
            const mark = markedDates[day.dateString];
            setSelectedDateEntries(mark?.dayEntries || []);
          }}
        />

        <View style={styles.selectionWrapper}>
          {selectedDateEntries.length > 0 ? (
            <>
              <Text style={[styles.selectionTitle, { color: theme.title }]}>Entries for this day:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {selectedDateEntries.map((entry, index) => (
                  <Pressable 
                    key={index} 
                    style={[styles.entryCard, { backgroundColor: theme.card }]}
                    onPress={() => setSelectedEntryForModal(entry)}
                  >
                    <Image source={{ uri: entry.json.image }} style={styles.entryThumb} />
                    <Text numberOfLines={1} style={[styles.entryText, { color: theme.text }]}>
                      {entry.json.text || "No text"}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          ) : selectedDate ? (
            <View>
              <Text style={[styles.selectionTitle, { color: theme.title }]}>Entries for this day:</Text>
              <Pressable 
                style={[styles.addBox, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => router.push(`/addEntry?selectedDate=${selectedDate}`)}
              >
                <View style={styles.addBoxContent}>
                  <MaterialCommunityIcons name="calendar-plus" size={30} color="#4CAF50" />
                  <View style={styles.addBoxTextContainer}>
                    <Text style={[styles.addBoxTitle, { color: theme.text }]}>No entry for this day</Text>
                    <Text style={{ color: theme.subtext }}>Tap to write a new memory</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={theme.subtext} />
                </View>
              </Pressable>
            </View>
          ) : (
            <Text style={[styles.hintText, { color: theme.subtext }]}>Select a date to view or add entries</Text>
          )}
        </View>
      </View>

      <Modal visible={!!selectedEntryForModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <Pressable style={styles.modalOverlay} onPress={() => setSelectedEntryForModal(null)} />
          <View style={styles.modalContent}>
            <Pressable style={styles.closeBtn} onPress={() => setSelectedEntryForModal(null)}>
              <Ionicons name="close-circle" size={35} color="white" />
            </Pressable>
            <Image 
              source={{ uri: selectedEntryForModal?.json.templateImages[0] }} 
              style={styles.fullImage}
              resizeMode="contain"
            />
            <Pressable 
              style={styles.editBtn} 
              onPress={() => {
                const uri = selectedEntryForModal.uri;
                setSelectedEntryForModal(null);
                router.push(`/editEntry?path=${encodeURIComponent(uri)}`);
              }}
            >
              <Text style={styles.editBtnText}>Edit Entry</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  header: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold' },
  exportBtnHeader: { padding: 10, borderRadius: 12, elevation: 2 },
  statsCard: { padding: 20, borderRadius: 20, elevation: 4, shadowOpacity: 0.1 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statsText: { fontSize: 18, fontWeight: '700' },
  progressBase: { height: 12, backgroundColor: '#e0e0e0', borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#4CAF50' },
  
  selectionWrapper: { marginTop: 15, paddingHorizontal: 20, flex: 1 },
  selectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  horizontalScroll: { flexDirection: 'row' },
  entryCard: { width: 120, height: 130, marginRight: 15, borderRadius: 15, padding: 8, elevation: 3, marginBottom: 10 },
  entryThumb: { width: '100%', height: 80, borderRadius: 10, marginBottom: 5 },
  entryText: { fontSize: 12, textAlign: 'center' },

  addBox: { borderRadius: 15, borderWidth: 1, padding: 20, elevation: 2, borderStyle: 'dashed' },
  addBoxContent: { flexDirection: 'row', alignItems: 'center' },
  addBoxTextContainer: { flex: 1, marginLeft: 15 },
  addBoxTitle: { fontSize: 16, fontWeight: 'bold' },
  hintText: { textAlign: 'center', marginTop: 20, fontStyle: 'italic' },

  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.85)' },
  modalContent: { width: width * 0.9, height: height * 0.8, justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '100%', height: '85%', borderRadius: 10 },
  closeBtn: { position: 'absolute', top: -10, right: 0, zIndex: 10 },
  editBtn: { marginTop: 20, backgroundColor: 'white', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  editBtnText: { color: 'black', fontWeight: 'bold', fontSize: 16 },

  loadingOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    zIndex: 1000, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  loadingText: { color: 'white', marginTop: 10, fontWeight: 'bold' }
});