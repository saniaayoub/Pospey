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
            borderHide={true}
            onPress={() => navigationRef.goBack()}
            // RightComp={LanguageDropdown}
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
                {t('TERMS_N_CONDITIONS')}
              </Text>
              <Text style={styles.regularBold}>
                {t('LAST_UPDATED')}:{' '}
                {moment(new Date('2024-10-01')).format('LL')}
              </Text>
            </View>
          </View>

          {data.map((e, i) => {
            return (
              <>
                <View key={i} style={[styles.row, {alignItems: 'center'}]}>
                  <Icon
                    name={'dot-fill'}
                    size={moderateScale(20)}
                    color={theme.colors.darkText}
                    type={'Octicons'}
                  />
                  <Text style={[styles.regularBold]}>
                    {'  '}
                    {e.title}
                  </Text>
                </View>

                <Text style={[styles.normalSmall]}>{e.text}</Text>
              </>
            );
          })}
        </View>

        {/* <View style={[{alignItems: 'center', marginBottom: moderateScale(20)}]}>
          <Button
            onPress={() => {
              onButtonPress(true);
            }}
            title={'Accept and Continue'}
            textStyle={{fontSize:theme.fontSizes.regular}}
          />
        </View> */}
      </ScrollView>
    </View>
  );
};

export default TermsnConditions;

const data = [
  {
    title: 'App Access and Use',
    text: `(a) Eligibility: By signing up and using POSPey, you represent and warrant that you are using the App for legitimate business purposes, specifically for managing point-of-sale transactions. You agree to provide accurate, complete, and up-to-date information during the registration process.\n\n(b) License Grant: Subject to your compliance with these terms, Quantum Paradigm grants you a limited, non-exclusive, non-transferable, and revocable license to access and use POSPey solely for managing your business transactions, inventory, and related financial data.\n\n(c) Account Responsibility: You are responsible for maintaining the confidentiality of your login credentials and are solely responsible for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account or any other breach of security.\n\n(d) Prohibited Activities: You agree not to use POSPey for any unlawful, fraudulent, or malicious purposes, including but not limited to unauthorized access to the system, data breaches, or misuse of customer data. Any violation of this clause may result in the suspension or termination of your account.\n\n(e) Compliance with Laws: You are responsible for ensuring that your use of POSPey complies with all applicable laws, regulations, and tax requirements, including but not limited to business licensing, tax reporting, and customer privacy protection.\n`,
  },
  {
    title: 'Intellectual Property',
    text: `(a) Ownership: POSPey, including its design, functionality, and software, is and shall remain the exclusive property of Quantum Paradigm. These terms do not grant you any ownership rights to the App or any associated intellectual property, except as expressly stated herein.\n\n(b) Feedback: Any suggestions, ideas, or feedback provided by you regarding POSPey will be considered the sole and exclusive property of Quantum Paradigm. We may use, modify, or implement this feedback without any obligation to you.\n`,
  },
  {
    title: 'Data Privacy and Security',
    text: `(a) Data Collection and Use: By using POSPey, you acknowledge and agree that Quantum Paradigm may collect, store, and process your business data, including transaction records, inventory details, and customer information, in accordance with our Privacy Policy. You are responsible for ensuring compliance with applicable data protection and privacy laws concerning your customers' information.\n\n(b) Security: We implement reasonable measures to protect your business data and customer information. However, you acknowledge that no system is completely secure, and Quantum Paradigm cannot guarantee absolute data security. We are not liable for any unauthorized access, loss, or alteration of your data.\n`,
  },
  {
    title: 'Termination',
    text: `(a) Termination by User: You may discontinue using POSPey at any time by deactivating your account or choosing not to renew your subscription. No refunds will be provided for any unused portion of the subscription.\n\n(b) Termination by Us: Quantum Paradigm reserves the right to suspend or terminate your account if you engage in any unlawful or fraudulent activities, violate these terms, or misuse POSPey. In such cases, you indemnify Quantum Paradigm from any liabilities arising from your actions.\n`,
  },
  {
    title: 'Transaction Data and Reports',
    text: `(a) Data Accuracy: You are responsible for the accuracy, completeness, and timeliness of the transaction data and inventory records entered into POSPey. Quantum Paradigm is not liable for any discrepancies or errors in your records.\n\n(b) Consent to Data Use: By using POSPey, you consent to our use of aggregated, anonymized data for improving our services, conducting analysis, and offering new features. No personally identifiable information of your customers will be used without your explicit consent.\n`,
  },
  {
    title: 'Indemnification',
    text: `You agree to indemnify and hold Quantum Paradigm, its affiliates, officers, employees, and agents harmless from any claims, damages, losses, or expenses (including reasonable legal fees) arising out of your use of POSPey, violation of these terms, or breach of any applicable laws and regulations.\n`,
  },
  {
    title: 'Governing Law and Dispute Resolution',
    text: `These Terms and Conditions are governed by and construed in accordance with the laws of Pakistan. Any disputes arising from the use of POSPey shall be resolved through amicable negotiation or, failing that, by arbitration in accordance with Pakistani law.\n`,
  },
  {
    title: 'Amendments',
    text: `Quantum Paradigm reserves the right to modify these Terms and Conditions at any time by providing notice through the App. Continued use of POSPey after such changes will constitute your acceptance of the updated Terms and Conditions.\n`,
  },
];
