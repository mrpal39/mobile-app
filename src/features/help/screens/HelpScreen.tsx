/**
 * Help & Support Screen
 * Help and support information screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export const HelpScreen: React.FC = () => {
  const helpItems = [
    { title: 'FAQs', description: 'Frequently asked questions', icon: '❓' },
    { title: 'User Guide', description: 'Complete user manual', icon: '📖' },
    { title: 'Contact Support', description: 'Get help from our team', icon: '💬' },
    { title: 'Report Issue', description: 'Report a bug or issue', icon: '🐛' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Help & Support</Text>
        <Text style={styles.subtitle}>Get help and support for your questions</Text>
      </View>

      <View style={styles.helpGrid}>
        {helpItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.helpCard} activeOpacity={0.7}>
            <Text style={styles.helpIcon}>{item.icon}</Text>
            <Text style={styles.helpTitle}>{item.title}</Text>
            <Text style={styles.helpDescription}>{item.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.contactSection}>
        <Text style={styles.contactTitle}>Need More Help?</Text>
        <Text style={styles.contactText}>
          Contact our support team at support@attendance.com or call +1 (555) 123-4567
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  helpGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  helpCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  helpIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    textAlign: 'center',
  },
  helpDescription: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  contactSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
});

