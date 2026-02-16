import moment from 'moment-timezone';
import React from 'react';
import {useTranslation} from 'react-i18next';
import {ScrollView, Text, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import BackButton from '../../components/BackButton';
import Icon from '../../components/Icon';
import theme from '../../config/theme';
import styles from '../../GlobalStyles';
import {navigationRef} from '../../navigation';

const TermsnConditions = ({navigation, route}) => {
  const {t} = useTranslation();

  return (
    <View style={{flex: 1, backgroundColor: 'white'}}>
      <ScrollView>
        <View
          style={{
            width: '90%',
            alignSelf: 'center',
          }}>
          <BackButton
            style={styles.marginBS}
            borderHide={true}
            onPress={() => navigationRef.goBack()}
          />
          <View
            style={{
              flexDirection: 'row',
              borderWidth: 1,
              borderRadius: moderateScale(5),
              marginBottom: verticalScale(10),
              paddingVertical: verticalScale(10),
              paddingHorizontal: moderateScale(20),
              alignItems: 'center',
              justifyContent: 'center',
              borderColor: theme.colors.border,
            }}>
            <View style={styles.centerAlign}>
              <Text style={[styles.heading2, {color: theme.colors.primary}]}>
                {t('TERMSNCONDION')}
              </Text>
              <Text style={styles.regularBold}>
                {t('LAST_UPDATED')}:{' '}
                {moment(new Date('2025-05-05')).format('LL')}
              </Text>
            </View>
          </View>

          {data.map((e, i) => {
            return (
              <View key={i} style={{marginBottom: verticalScale(15)}}>
                <View
                  style={[
                    styles.row,
                    {alignItems: 'center', marginBottom: verticalScale(5)},
                  ]}>
                  <Icon
                    name={'dot-fill'}
                    size={moderateScale(20)}
                    color={theme.colors.darkText}
                    type={'Octicons'}
                    style={{marginTop: moderateScale(5)}}
                  />
                  <Text style={[styles.regularBold]}>
                    {'  '}
                    {e.title}
                  </Text>
                </View>

                {e.clauses ? (
                  e.clauses.map((clause, ci) => (
                    <View key={ci} style={{marginBottom: verticalScale(10)}}>
                      <View
                        style={[
                          styles.row,
                          styles.centerAlign,
                          styles.marginLS,
                          {justifyContent: 'flex-start'},
                        ]}>
                        <Icon
                          name={'dot-fill'}
                          size={moderateScale(10)}
                          color={theme.colors.darkText}
                          type={'Octicons'}
                          style={{marginTop: moderateScale(5)}}
                        />
                        <Text style={[styles.regularBold, styles.marginLS]}>
                          {clause.title}
                        </Text>
                      </View>
                      <Text style={[styles.normalSmall, styles.marginLS]}>
                        {clause.text}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={[styles.normalSmall]}>{e.text}</Text>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default TermsnConditions;
const data = [
  {
    title: 'App Access and Use',
    clauses: [
      {
        title: 'Eligibility',
        text: `By signing up for and using POSpey (the App), you represent and warrant that you will use the App solely for legitimate business purposes. You agree to provide accurate, complete, and up-to-date information during registration.`,
      },
      {
        title: 'License Grant',
        text: `Subject to these Terms, Quantum Paradigm grants you a limited, non-exclusive, non-transferable, revocable license to access and use the App for business transactions, inventory management, customer management and related financial data.`,
      },
      {
        title: 'Account Responsibility',
        text: `You are responsible for safeguarding your credentials and for all activities under your account. You agree to notify us immediately of any unauthorized use or security breach.`,
      },
      {
        title: 'Prohibited Activities',
        text: `You must not use the App for unlawful, fraudulent, or malicious purposes, including unauthorized access, data breaches, or misuse of customer information. Violation may result in suspension or termination of your account.`,
      },
      {
        title: 'Compliance with Laws',
        text: `You are responsible for ensuring that your use of the App complies with all applicable laws, regulations, and tax requirements, including business licensing, tax registration, reporting, collection, and remittance, as well as customer-privacy obligations.`,
      },
    ],
  },
  {
    title: 'Intellectual Property',
    clauses: [
      {
        title: 'Ownership',
        text: `All software, design, and associated intellectual property remain the exclusive property of Quantum Paradigm.`,
      },
      {
        title: 'Feedback',
        text: `Any suggestions or feedback you provide become our sole property; we may use or implement them without obligation to you.`,
      },
    ],
  },

  {
    title: 'Data Privacy and Security',
    clauses: [
      {
        title: 'Collection and Use',
        text: `We may collect, store, and process your business data in accordance with our Privacy Policy. You are responsible for complying with all applicable data-protection laws.`,
      },
      {
        title: 'Security',
        text: `We implement reasonable administrative, technical, and physical safeguards but cannot guarantee absolute security against unauthorized access or loss.`,
      },
    ],
  },
  {
    title: 'Tax Features and User Responsibilities',
    clauses: [
      {
        title: 'Calculation Convenience',
        text: `Tax calculations are provided solely for convenience; we do not offer tax advice or guarantee compliance.`,
      },
      {
        title: 'Responsibilities',
        text: `You alone are responsible for: \n1. Determining applicable taxes, fees, or surcharges.\n2. Registering with required tax authorities. \n3. Collecting, reporting, and remitting all applicable taxes, duties, or fees.`,
      },
      {
        title: 'Self-Certification',
        text: `By enabling any tax feature, you warrant that you are duly registered and authorized to collect and remit taxes.`,
      },
      {
        title: 'Professional Advice',
        text: `You should consult a qualified tax advisor or legal professional for full compliance.`,
      },
    ],
  },
  {
    title: 'Transaction Data and Reports',
    clauses: [
      {
        title: 'Accuracy',
        text: `You are responsible for the accuracy, completeness, and timeliness of all transaction and inventory data entered into the App.`,
      },
      {
        title: 'Data Use Consent',
        text: `You consent to our use of aggregated, anonymized data for analytics and service improvements; no personally identifiable information is used without your consent.`,
      },
    ],
  },
  {
    title: 'Subscriptions and Payments',
    clauses: [
      {
        title: 'Subscription Plans',
        text: `See the Subscription Page for current plans, features, pricing, and billing cycles. Data export is unavailable on the Free Plan; paid plans may include export limits.`,
      },
      {
        title: 'Billing',
        text: `All fees are billed in advance for the selected term.`,
      },
      {
        title: 'Manual Renewal & Plan Reversion',
        text: `Subscriptions do not auto-renew; you must manually renew before expiration. Failure to renew reverts you to the Free Plan with limited features..`,
      },
      {
        title: 'Changes to Plans and/or Pricing',
        text: `You will not be charged extra or forced off your purchased plan until that term expires; at expiration, you must choose from then-current plans.`,
      },
      {
        title: 'Termination & Refunds',
        text: ` Quantum Paradigm may suspend or terminate your subscription and access to the App at any time, with or without cause, by notifying you via in‑app notification or your registered email address.Immediate termination may occur if required by law or upon any breach of these Terms. No refunds will be provided under any circumstances, except as required by applicable law.`,
      },
    ],
  },
  {
    title: 'Service Levels & Support',
    clauses: [
      {
        title: 'Support Channels',
        text: `Support is provided via the in-App help portal.`,
      },
      {
        title: 'Response Times',
        text: `We aim to respond to support requests within 3 business days for non-critical issues and within 1 business day for critical incidents.`,
      },
      {
        title: 'Exclusions',
        text: `Support does not cover issues caused by third-party software, custom integrations, user error, or force majeure events.`,
      },
    ],
  },
  {
    title: 'Indemnification',
    text: `You agree to defend, indemnify, and hold harmless Quantum Paradigm and its affiliates, officers, and employees from any claims, liabilities, damages, losses, or expenses (including reasonable attorneys' fees) arising from your use of the App, breach of these Terms, or your failure to comply with applicable laws.`,
  },
  {
    title: 'Limitation of Liability',
    clauses: [
      {
        title: 'Exclusions',
        text: `To the fullest extent permitted by law, we disclaim all direct, indirect, incidental, special, punitive, and consequential damages, including loss of profits or data.`,
      },
      {
        title: 'Liability Cap',
        text: `Our aggregate liability for any claims shall not exceed the total fees paid by you under these Terms during the 12 months preceding the event giving rise to liability.`,
      },
    ],
  },
  {
    title: 'Discontinuation of Service',
    text: `We reserve the right to modify, suspend, or discontinue the App, in whole or in part, at any time and for any reason, with or without notice. You agree that we shall not be liable to you or any third party for any modification, suspension, or discontinuation of the App or any part thereof. In the event of discontinuation, your account will be considered terminated under these Terms.`,
  },
  {
    title: 'Force Majeure',
    text: `Quantum Paradigm shall not be held liable for any failure or delay in performance of its obligations under these Terms if such failure or delay arises from events beyond its reasonable control. These events include, but are not limited to, natural disasters, acts of war, terrorism, labor disputes, governmental actions, pandemics, or disruptions in telecommunications or internet services.\n\nIn the event of such occurrences, Quantum Paradigm will make reasonable efforts to resume its obligations as soon as practicable. However, if the impact of the force majeure event persists for more than 60 days, either party may terminate these Terms by providing notice through any available means, including in-app notifications or other electronic communication channels.`,
  },
  {
    title: 'Data Retention and Termination',
    clauses: [
      {
        title: 'Data Export',
        text: `Upon termination of your account, paid customers may export data for up to 60 days, subject to plan export limits. Free Plan users cannot export data.`,
      },
      {
        title: 'Post-Export Handling',
        text: `After the export period, we may delete, anonymize, or aggregate your data in accordance with our Privacy Policy and applicable laws.`,
      },
      {
        title: 'Account Cancellation',
        text: `You may delete your account at any time through the App. No refunds will be issued except as required by applicable law, and your data will be handled per this Section.`,
      },
    ],
  },
  {
    title: 'Export Control & Compliance',
    text: `You agree to comply with all applicable export control laws and regulations in your use of the App.`,
  },
  {
    title: 'Language',
    text: `These Terms are written in English. If translated, the English version shall prevail.`,
  },
  {
    title: 'Miscellaneous',
    clauses: [
      {
        title: 'Severability',
        text: `If any provision is invalid or unenforceable, the remaining provisions remain in effect.`,
      },
      {
        title: 'Waiver',
        text: `Failure to enforce any right does not waive that right.`,
      },
      {
        title: 'Assignment',
        text: `You may not assign these Terms without our prior written consent.`,
      },
      {
        title: 'Entire Agreement',
        text: `These Terms constitute the complete and exclusive agreement between you and Quantum Paradigm regarding the App and supersede all prior agreements, negotiations, and understandings`,
      },
    ],
  },
  {
    title: 'Governing Laws & Dispute Resolution',
    text: `These Terms and Conditions are governed by and construed in accordance with the laws of Pakistan. Any disputes arising from the use of POSpey shall be resolved through amicable negotiation or, failing that, by arbitration in accordance with Pakistani law.`,
  },
  {
    title: 'Amendments',
    text: `Quantum Paradigm reserves the right to modify these Terms at any time. If we make material changes—such as updates significantly affecting your rights, obligations, or use of the App—we will notify you via an in‑app notification that the Terms have been updated. Continued use of the App after notification constitutes acceptance of the updated Terms.`,
  },
  {
    title: 'Acceptance',
    text: `By accessing or using the App, you confirm that you have read, understood, and agree to be bound by these Terms.`,
  },
];
