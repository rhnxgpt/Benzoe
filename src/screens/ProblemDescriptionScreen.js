import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const DEPARTMENT_SYMPTOMS = {
  'Dental': [
    'Toothache / Sharp Pain',
    'Bleeding or Swollen Gums',
    'Cavity / Tooth Decay',
    'Sensitivity to Hot/Cold',
    'Wisdom Tooth Discomfort',
    'Braces / Teeth Alignment',
    'Mouth Ulcers & Sores',
    'Broken or Chipped Tooth',
  ],
  'Cardiology': [
    'Chest Pain / Tightness',
    'High Blood Pressure',
    'Palpitations / Rapid Beat',
    'Shortness of Breath',
    'Swelling in Feet or Legs',
    'Dizziness & Fainting',
    'Heart Disease Follow-up',
    'High Cholesterol',
  ],
  'Pediatrics': [
    'High Fever & Chills',
    'Persistent Cough & Cold',
    'Stomach Infection & Vomiting',
    'Skin Rashes & Allergies',
    'Vaccination Consultation',
    'Poor Appetite & Weakness',
    'Growth & Height Checkup',
    'Ear or Throat Infection',
  ],
  'Gynecology': [
    'Irregular / Painful Periods',
    'Pregnancy Care & Checkup',
    'PCOS / PCOD Management',
    'Pelvic Pain & Cramps',
    'Vaginal Health & Infection',
    'Fertility Consultation',
    'Menopause Symptoms',
    'Hormonal Imbalance',
  ],
  'Dermatology (Skin)': [
    'Acne & Severe Pimples',
    'Hair Fall & Scalp Issues',
    'Skin Rash & Allergies',
    'Eczema & Dry Flaky Skin',
    'Dark Spots & Pigmentation',
    'Fungal Infection',
    'Itching & Irritation',
    'Skin Tag / Mole Evaluation',
  ],
  'Orthopedics': [
    'Severe Back & Lower Spine Pain',
    'Knee Joint Pain & Stiffness',
    'Neck & Shoulder Strain',
    'Fracture / Bone Injury',
    'Arthritis & Joint Swelling',
    'Sports Muscle Strain',
    'Difficulty Walking',
    'Ligament & Tendon Pain',
  ],
  'ENT': [
    'Earache & Infection',
    'Throat Pain & Tonsils',
    'Sinus Congestion & Headache',
    'Hearing Loss & Ringing',
    'Nasal Blockage & Bleeding',
    'Vertigo & Dizziness',
    'Voice Hoarseness',
    'Snoring & Sleep Apnea',
  ],
  'General Medicine': [
    'High Fever & Body Pain',
    'Severe Cold & Viral Cough',
    'Stomach Infection / Acid Reflux',
    'Diabetes & Blood Sugar',
    'High BP & Dizziness',
    'Chronic Fatigue & Weakness',
    'Migraine Headache',
    'Routine Health Checkup',
  ],
};

const DEFAULT_SYMPTOMS = [
  'General Health Issue',
  'Follow-up Visit',
  'Second Opinion',
  'Routine Examination',
  'Medication Refill',
  'Lab Test Result Consultation',
  'Chronic Condition Care',
];

export default function ProblemDescriptionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isDarkMode } = useTheme();

  const { doctor = {}, category = 'General Medicine', date = 'Today' } = route.params || {};

  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [customDescription, setCustomDescription] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const matchedKey = Object.keys(DEPARTMENT_SYMPTOMS).find(
    (key) => key.toLowerCase().includes(category.toLowerCase()) || category.toLowerCase().includes(key.toLowerCase())
  );
  const symptomsList = matchedKey ? DEPARTMENT_SYMPTOMS[matchedKey] : DEFAULT_SYMPTOMS;

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handleContinue = () => {
    navigation.navigate('OrderSummary', {
      doctor,
      category,
      date,
      problems: selectedSymptoms,
      customDescription: showCustomInput ? customDescription : null,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#FFFFFF' }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color={isDarkMode ? '#FFF' : '#121212'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
          Step 1: Select Symptoms
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* QUESTION HEADING */}
          <Text style={[styles.mainQuestionTitle, { color: isDarkMode ? '#FFF' : '#121212' }]}>
            What are you suffering from?
          </Text>
          <Text style={styles.subQuestionText}>
            Select all symptoms that apply for <Text style={styles.highlightCategory}>{category}</Text>. This helps {doctor.name || 'the doctor'} prepare before your visit.
          </Text>

          {/* 7-8 SYMPTOM CHIPS */}
          <View style={styles.symptomsGrid}>
            {symptomsList.map((symptom, idx) => {
              const isSelected = selectedSymptoms.includes(symptom);
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.symptomChip,
                    { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' },
                    isSelected && styles.selectedSymptomChip,
                  ]}
                  onPress={() => toggleSymptom(symptom)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.checkboxCircle, isSelected && styles.selectedCheckbox]}>
                    {isSelected && <Feather name="check" size={12} color="#FFF" />}
                  </View>
                  <Text style={[styles.symptomText, { color: isDarkMode ? '#FFF' : '#121212' }, isSelected && styles.selectedSymptomText]}>
                    {symptom}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* OTHER / CUSTOM DESCRIPTION BUTTON */}
          <TouchableOpacity
            style={[
              styles.otherToggleBtn,
              { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' },
              showCustomInput && styles.otherToggleBtnActive,
            ]}
            onPress={() => setShowCustomInput(!showCustomInput)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="pencil-outline" size={18} color="#FF3D00" />
            <Text style={[styles.otherToggleText, { color: isDarkMode ? '#FFF' : '#121212' }]}>
              {showCustomInput ? "Hide custom description" : "Describe specific problem in detail"}
            </Text>
          </TouchableOpacity>

          {showCustomInput && (
            <View style={[styles.customInputCard, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FAFAFA' }]}>
              <TextInput
                style={[styles.textInput, { color: isDarkMode ? '#FFF' : '#121212' }]}
                placeholder="Type your medical symptoms or medical history here..."
                placeholderTextColor="#999999"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={customDescription}
                onChangeText={setCustomDescription}
              />
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* FOOTER CTA */}
      <View style={[styles.fixedFooter, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderTopColor: isDarkMode ? '#222' : '#F5F5F5' }]}>
        <Text style={styles.selectedCountText}>
          {selectedSymptoms.length} {selectedSymptoms.length === 1 ? 'symptom' : 'symptoms'} selected
        </Text>
        <TouchableOpacity
          style={[
            styles.continueBtn,
            selectedSymptoms.length === 0 && !customDescription && styles.continueBtnDisabled,
          ]}
          disabled={selectedSymptoms.length === 0 && !customDescription}
          onPress={handleContinue}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>Continue to Billing</Text>
          <Feather name="arrow-right" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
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
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  mainQuestionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  subQuestionText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#777777',
    lineHeight: 18,
    marginBottom: 20,
  },
  highlightCategory: {
    color: '#FF3D00',
    fontWeight: '600',
  },
  symptomsGrid: {
    gap: 10,
    marginBottom: 16,
  },
  symptomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },
  selectedSymptomChip: {
    backgroundColor: '#FFF0EC',
  },
  checkboxCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CCCCCC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheckbox: {
    backgroundColor: '#FF3D00',
    borderColor: '#FF3D00',
  },
  symptomText: {
    fontSize: 13.5,
    fontWeight: '500',
    flex: 1,
  },
  selectedSymptomText: {
    color: '#FF3D00',
    fontWeight: '700',
  },
  otherToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 10,
    marginBottom: 12,
  },
  otherToggleBtnActive: {
    backgroundColor: '#FFF0EC',
  },
  otherToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  customInputCard: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  textInput: {
    minHeight: 90,
    fontSize: 13,
    fontWeight: '500',
  },
  fixedFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  selectedCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#777777',
  },
  continueBtn: {
    height: 46,
    paddingHorizontal: 22,
    borderRadius: 23,
    backgroundColor: '#FF3D00',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  continueBtnDisabled: {
    backgroundColor: '#CCCCCC',
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
