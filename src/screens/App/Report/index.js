import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import BackButton from '../../../components/BackButton';
import Card from '../../../components/Card';
import Wrapper from '../../../components/wrapper';
import {height, navigate} from '../../../config/constants';
import CustomRBSheet from '../../../components/RBSheet';
import PopUp from '../../../components/PopUp';
import {useAppDispatch} from '../../../store/hooks';
import {checkAccess} from '../../../store/Customers';
import {navigationRef} from '../../../navigation';

const Report = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const [basicAccess, setBasicAccess] = useState(true);
  const [advAccess, setAdvAccess] = useState(true);

  const {t} = useTranslation();
  const infoRBSheet = useRef();
  useEffect(() => {
    // let form = {
    //   type: 'Basic Reports',
    // };
    // dispatch(checkAccess(form)).then(res => {
    //   setBasicAccess(false);
    //   if (res?.error?.message !== 'Rejected') {
    //     setBasicAccess(res?.payload?.body?.access);
    //   }
    // });
  }, []);

  useEffect(() => {
    // let form = {
    //   type: 'Advance Reports',
    // };
    // setAdvAccess(false);
    // dispatch(checkAccess(form)).then(res => {
    //   if (res?.error?.message !== 'Rejected') {
    //     setAdvAccess(res?.payload?.body?.access);
    //   }
    // });
  }, []);

  const list = [
    {
      title: t('SALES_SUMMARY'),
      leftIcon: 'chart-line',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef.navigate('SalesSummary', {access: basicAccess});
      },
      type: 'Basic',
    },
    {
      title: t('STOCK_SALES_SUMMARY'),
      leftIcon: 'cube-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef.navigate('StockSalesSummary', {
          access: advAccess,
        });
      },
      type: 'Advance',
    },
  ];

  return (
    <Wrapper>
      <BackButton
        title={t('REPORT')}
        onPress={() => navigate({navigation, back: true})}
        rightBtn="information-outline"
        rightButtonPress={() => {
          infoRBSheet.current.open();
        }}
      />

      {list?.map(data => {
        return (
          <Card
            title={data?.title}
            leftIcon={data?.leftIcon}
            rightIcon={data?.rightIcon}
            iconType={data?.iconType}
            onPress={data?.onPress}
          />
        );
      })}

      <CustomRBSheet rbsheetRef={infoRBSheet} height={height * 0.3}>
        <PopUp
          title={t('REPORT')}
          text={t('IF_YOU_NEED_ADDITIONAL_REPORTS')}
          onPress={() => {
            infoRBSheet?.current?.close();
          }}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default Report;
