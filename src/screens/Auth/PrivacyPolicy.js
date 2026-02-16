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
// import {setRouteFlag} from '../../redux/actions';

const PrivacyPolicy = ({navigation, route}) => {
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
                {t('PRIVACY_POLICY')}
              </Text>
              <Text style={styles.regularBold}>
                {t('LAST_UPDATED')}:{' '}
                {moment(new Date('2025-05-05')).format('LL')}
              </Text>
            </View>
          </View>

          <Text style={[styles.normalSmall, styles.marginBM]}>
            POSpey is a product of Quantum Paradigm (Private) Limited, a company
            incorporated under the applicable laws of Pakistan (“we”, “us”,
            “our”, or “Company”). The domain name, www.quantumparadigm.io, is
            exclusively owned by us.
            {'\n'}We value your privacy and are committed to protecting your
            personal information. This Privacy Policy explains how we collect,
            use, and disclose information related to your use of the POSpey
            point-of-sale (POS) application. The policy applies to shop owners
            and users of the POSpey app (“you”, “your”, or “user”). Please read
            this policy carefully as by accessing or using POSpey, you agree to
            the terms outlined below.
          </Text>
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

export default PrivacyPolicy;

const data = [
  {
    title: 'Information We Collect',
    text: `We collect the following types of information when you use POSpey:\n\n(a) Personal Information: Name, email address, phone number, and business details such as shop name, address, and business category. Payment and financial information for processing transactions (e.g., bank account or card details).\n\n(b) Usage Information: Transaction data, including sales history, inventory levels, customer information (if provided by the shop owner), and purchase details. Technical information such as your IP address, browser type, device information, and usage patterns within the app.\n\n(c) Device Information: Information about your device (e.g., device ID, operating system, browser type) and location data (if enabled).\n\n(d) Cookies and Tracking Technologies: We may use cookies and similar technologies to enhance your experience, including remembering your preferences and tracking user interaction with the app. You can choose to disable cookies through your browser settings.\n`,
  },
  {
    title: 'How We Use Your Information',
    text: `We use the information we collect for various purposes, including:\n\n(a) Providing and Improving the Service: To facilitate transactions, manage sales and inventory, and improve the functionality of POSpey. To optimize user experience based on usage data and feedback.\n\n(b) Communication: To send important updates, notifications about system maintenance, new features, or security alerts. To respond to customer service inquiries or provide support.\n\n(c) Financial Processing: To process payments, refunds, and manage financial transactions securely through approved payment gateways.\n\n(d) Compliance and Legal Obligations: To comply with applicable laws, regulations, and legal requirements, including the prevention of fraud and security issues. This includes compliance with applicable export control laws and regulations.\n\n(e) Analytics and Improvements: To analyze app performance and improve service offerings. Aggregated data may be used for internal analysis or market research, but it will not include personally identifiable information.\n`,
  },
  {
    title: 'Sharing of Information',
    text: `We do not sell or rent your personal information to third parties. However, we may share information in the following circumstances:\n\n(a) Service Providers: We may share information with third-party service providers who assist with processing transactions, maintaining the app, or providing customer support. These parties are bound by confidentiality agreements and are authorized to use your information only as necessary to provide these services.\n\n(b) Legal Compliance: We may disclose your information if required by law, regulation, legal process, or governmental request to protect the rights, property, or safety of our users, or to enforce our Terms of Service.\n\n(c) Business Transfers: If we undergo a business transition, such as a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction. We will notify you of any changes in ownership or uses of your personal data.\n`,
  },
  {
    title: 'Security of Your Information',
    text: `We take reasonable measures to protect your personal information from unauthorized access, loss, misuse, or alteration. Payment information is processed using secure encryption technologies. However, please note that no method of transmission over the internet is completely secure, and we cannot guarantee the absolute security of your data.\n`,
  },
  {
    title: 'Data Retention and Termination',
    text: `We retain your information for as long as necessary to fulfill the purposes outlined in this Privacy Policy unless a longer retention period is required or permitted by law. Transactional and financial data may be retained for record-keeping, auditing, or compliance purposes.\n\nUpon termination of your account, paid customers may export their data for up to 60 days. After that period, we will at our discretion either delete, anonymize, or aggregate your data in accordance with this Privacy Policy and applicable laws.`,
  },
  {
    title: 'Your Choices and Rights',
    text: `You have the right to:\n\n(a) Access and Update Information: You can view and update your personal information through the POSpey app settings. If you wish to delete or correct inaccurate information, contact our support team.\n\n(b) Opt-Out of Communications: You may opt-out of non-essential communications such as promotional messages by adjusting your notification settings within the app.\n\n(c) Disable Cookies: You can control cookie settings through your browser, but disabling cookies may affect your experience with the app.\n`,
  },
  {
    title: "Children's Privacy",
    text: `POSpey is not intended for use by children under the age of 18. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us so we can take appropriate action.\n`,
  },
  {
    title: 'Changes to this Policy',
    text: `We may update this Privacy Policy from time to time. Any significant changes will be communicated through the app or other communication channels. We encourage you to review this policy periodically.\n`,
  },
  {
    title: 'Contact Us',
    text: `If you have any questions or concerns about this Privacy Policy or how we handle your information, please contact us at info@quantumparadigm.io.\n\nBy accessing or using POSpey, you agree to this Privacy Policy. If you do not agree, please do not use our services.\n`,
  },
];
