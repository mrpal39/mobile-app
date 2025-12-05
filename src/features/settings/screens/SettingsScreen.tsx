/**
 * Settings Screen
 * App settings and preferences screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useAuthStore } from '../../../store/authStore';
import { useTenantStore } from '../../../store/tenantStore';

export const SettingsScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);

  const settingsSections = [
    {
      title: 'Account',
      items: [
        { label: 'Profile', value: `${user?.first_name} ${user?.last_name}`, onPress: () => {} },
        { label: 'Email', value: user?.email || '', onPress: () => {} },
        { label: 'Change Password', value: '', onPress: () => {} },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          label: 'Notifications',
          value: '',
          type: 'switch',
          enabled: notificationsEnabled,
          onToggle: setNotificationsEnabled,
        },
        {
          label: 'Biometric Login',
          value: '',
          type: 'switch',
          enabled: biometricEnabled,
          onToggle: setBiometricEnabled,
        },
      ],
    },
    {
      title: 'Organization',
      items: [
        { label: 'Tenant', value: currentTenant?.name || 'N/A', onPress: () => {} },
        { label: 'Role', value: user?.role || 'N/A', onPress: () => {} },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your app preferences</Text>
      </View>

      {settingsSections.map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionContent}>
            {section.items.map((item, itemIndex) => (
              <TouchableOpacity
                key={itemIndex}
                style={styles.settingItem}
                onPress={item.onPress}
                disabled={item.type === 'switch'}
                activeOpacity={0.7}
              >
                <View style={styles.settingItemContent}>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  {item.type === 'switch' ? (
                    <Switch
                      value={item.enabled}
                      onValueChange={item.onToggle}
                      trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
                      thumbColor="#FFFFFF"
                    />
                  ) : (
                    <View style={styles.settingValueContainer}>
                      {item.value ? (
                        <Text style={styles.settingValue}>{item.value}</Text>
                      ) : null}
                      <Text style={styles.settingArrow}>›</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  settingItemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#000000',
  },
  settingValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 8,
  },
  settingArrow: {
    fontSize: 20,
    color: '#8E8E93',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
  },
});

