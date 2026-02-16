import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import BackButton from '../../../components/BackButton';
import Faq from '../../../components/Faq';
import Wrapper from '../../../components/wrapper';

const FAQS = ({navigation, route}) => {
  const {t} = useTranslation();
  const [activeIndex, setActiveIndex] = useState(null); // New state to track which FAQ is active

  const [faqs, setFaqs] = useState([
    {
      title: t('WHAT_IS_THE_QUICK_BILL'),
      text: t('THE_QUICK_BILL_FEATURE'),
      onPress: () => {},
    },
    {
      title: t('QUICK_CODE_USED'),
      text: t('QUICK_CODE_4_DIGIT'),
      onPress: () => {},
    },
    {
      title: t('HOW_CAN_I_ADD_PRODUCT'),
      text: t('IN_THE_POS_SYSTEM'),
      onPress: () => {},
    },
    {
      title: t('ADDITIONAL_REPORT'),
      text: t('IF_YOU_NEED_ADDITIONAL_REPORTS'),
      onPress: () => {},
    },
    {
      title: t('HOW_DO_I_OPEN_CUSTOMER_ACCOUNT'),
      text: t('TO_OPEN_CUSTOMER_ACCOUNT'),
      onPress: () => {},
    },
    {
      title: t('ADD_STAFF_MEMBER_SYSTEM'),
      text: t('ADD_A_STAFF_MEMBER'),
      onPress: () => {},
    },
    {
      title: t('UPDATING_STOCK'),
      text: t('TYPES_OF_STOCK'),
      onPress: () => {},
    },
    {
      title: t('HOW_DO_GENERATE_BILL'),
      text: t('GENERATE_BILL_DETAIL'),
      onPress: () => {},
    },
    {
      title: t('DELETE_ACCOUNT_TEXT'),
      text: t('DELETE_ACCOUNT_DETAIL_TEXT'),
      onPress: () => {},
    },
  ]);

  return (
    <Wrapper>
      <BackButton title={t('FAQS')} onPress={() => navigation.goBack()} />
      {faqs?.map((faq, i) => {
        return (
          <Faq
            key={i}
            title={faq?.title}
            textt={faq?.text}
            isActive={activeIndex === i} // Pass down whether this FAQ is active
            onPress={() => setActiveIndex(activeIndex === i ? null : i)} // Toggle FAQ
          />
        );
      })}
    </Wrapper>
  );
};

export default FAQS;
