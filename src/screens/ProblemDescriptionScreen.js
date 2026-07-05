import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const CATEGORY_ISSUES = {
  'Physician': [
    'Fever', 'Cold & Cough', 'Headache', 'Stomach Pain', 'Body Pain / Weakness',
    'Diabetes Management', 'High Blood Pressure', 'Thyroid Problems', 'Fatigue / Low Energy',
    'General Health Checkup', 'Other'
  ],
  'Cardiologist': [
    'Chest Pain', 'High Blood Pressure', 'Palpitations (Fast Heartbeat)', 'Shortness of Breath',
    'High Cholesterol', 'Dizziness / Fainting', 'Heart Disease Follow-up', 'Swelling in Legs or Feet',
    'Irregular Heart Rhythm', 'Preventive Heart Checkup', 'Other'
  ],
  'Dentist': [
    'Toothache', 'Cavities / Tooth Decay', 'Gum Pain or Bleeding', 'Bad Breath',
    'Tooth Sensitivity', 'Broken or Chipped Tooth', 'Wisdom Tooth Pain', 'Teeth Cleaning',
    'Braces / Alignment Issues', 'Missing Tooth Replacement', 'Other'
  ],
  'Pediatrician': [
    'Fever', 'Cold & Cough', 'Vaccination Consultation', 'Stomach Problems', 'Skin Rashes',
    'Growth & Development Concerns', 'Poor Appetite', 'Allergies', 'Sleep Problems',
    'Child Health Checkup', 'Other'
  ],
  'Gynecologist': [
    'Irregular Periods', 'Pregnancy Consultation', 'PCOS / PCOD', 'Pelvic Pain', 'Vaginal Infection',
    'Fertility Concerns', 'Menopause Symptoms', 'Heavy Bleeding', 'Contraception Advice',
    "Routine Women's Health Checkup", 'Other'
  ],
  'Dermatologist': [
    'Acne / Pimples', 'Hair Fall', 'Skin Allergy', 'Eczema', 'Fungal Infection',
    'Pigmentation Issues', 'Itching', 'Psoriasis', 'Skin Rash', 'Mole / Skin Growth Evaluation', 'Other'
  ],
  'Orthopedic': [
    'Back Pain', 'Neck Pain', 'Knee Pain', 'Joint Pain', 'Shoulder Pain',
    'Fracture Follow-up', 'Sports Injury', 'Arthritis', 'Bone Pain', 'Difficulty Walking or Movement', 'Other'
  ],
  'Ophthalmologist': [
    'Blurred Vision', 'Eye Pain', 'Red Eyes', 'Eye Infection', 'Dry Eyes',
    'Cataract Consultation', 'Glaucoma Follow-up', 'Excessive Watering', 'Eye Injury',
    'Vision Checkup / Glasses Prescription', 'Other'
  ],
  'ENT Specialist': [
    'Ear Pain', 'Hearing Problems', 'Sinus Issues', 'Sore Throat', 'Tonsillitis',
    'Nasal Congestion', 'Nose Bleeding', 'Vertigo / Dizziness', 'Voice Problems', 'Snoring / Sleep Apnea', 'Other'
  ],
  'Psychiatrist': [
    'Anxiety', 'Depression', 'Stress Management', 'Panic Attacks', 'Sleep Disorders',
    'Mood Swings', 'OCD Symptoms', 'ADHD Concerns', 'Addiction / Substance Issues',
    'Emotional or Behavioral Problems', 'Other'
  ]
};

const DEFAULT_ISSUES = [
  'General Consultation', 'Follow-up', 'Second Opinion', 'Other'
];

export default function ProblemDescriptionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Extract previous params to pass them forward
  const { doctor = {}, category = 'Physician', date, time } = route.params || {};

  const [selectedIssues, setSelectedIssues] = useState([]);
  const [customDescription, setCustomDescription] = useState('');

  // Get issues based on category, fallback to default if not found
  const issuesList = CATEGORY_ISSUES[category] || DEFAULT_ISSUES;

  const toggleIssue = (issue) => {
    if (selectedIssues.includes(issue)) {
      setSelectedIssues(selectedIssues.filter(i => i !== issue));
    } else {
      setSelectedIssues([...selectedIssues, issue]);
    }
  };

  const handleContinue = () => {
    const hasOther = selectedIssues.includes('Other');
    navigation.navigate('OrderSummary', {
      doctor,
      category,
      date,
      time,
      problems: selectedIssues,
      customDescription: hasOther ? customDescription : null
    });
  };

  const hasOther = selectedIssues.includes('Other');
  const isContinueEnabled = selectedIssues.length > 0 && (!hasOther || customDescription.trim().length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
            <Feather name="chevron-left" size={24} color={theme.icon} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.screenTitle}>Describe Your Problem</Text>
          <Text style={styles.subtitle}>
            Please select the issues that best match your concern. This helps the doctor prepare before the consultation.
          </Text>

          <View style={styles.chipsContainer}>
            {issuesList.map((issue, index) => {
              const isSelected = selectedIssues.includes(issue);
              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => toggleIssue(issue)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {issue}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedIssues.includes('Other') && (
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Please describe your problem in detail..."
                placeholderTextColor={theme.textSecondary}
                multiline={true}
                textAlignVertical="top"
                value={customDescription}
                onChangeText={setCustomDescription}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Fixed CTA Button */}
        <View style={styles.fixedCtaContainer}>
          <TouchableOpacity
            style={[styles.ctaBtn, !isContinueEnabled && styles.ctaBtnDisabled]}
            activeOpacity={0.8}
            onPress={handleContinue}
            disabled={!isContinueEnabled}
          >
            <Text style={styles.ctaBtnText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 10,
  },
  iconButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.text,
    marginTop: 10,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: theme.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  chip: {
    backgroundColor: theme.surface,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chipSelected: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  chipTextSelected: {
    color: theme.primaryText,
  },
  inputContainer: {
    marginTop: 24,
  },
  textInput: {
    backgroundColor: theme.surface,
    borderRadius: 25,
    padding: 15,
    minHeight: 120,
    fontSize: 15,
    fontWeight: '400',
    color: theme.text,
    borderWidth: 1,
    borderColor: theme.border,
  },
  fixedCtaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: theme.background,
  },
  ctaBtn: {
    width: '100%',
    height: 60,
    backgroundColor: theme.primary,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaBtnDisabled: {
    backgroundColor: theme.textTertiary,
  },
  ctaBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.primaryText,
  },
});
