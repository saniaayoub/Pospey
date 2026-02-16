import React, {Component} from 'react';
import {WebView} from 'react-native-webview';
import {SafeAreaView, View, Linking} from 'react-native';
import {moderateScale} from 'react-native-size-matters';

class WebViewThatOpensLinksInNavigator extends Component {
  constructor(props) {
    super(props);
    this.webView = React.createRef();
  }

  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          overflow: 'hidden',
          backgroundColor: '#fff',
        }}>
        <WebView
          ref={ref => {
            this.webview = ref;
          }}
          source={{
            uri: this.props.url,
          }}
          style={{
            marginTop: moderateScale(20),
          }}
          onNavigationStateChange={event => {
            if (
              event.title.includes('Success') ||
              event.url.includes('payment_deposited')
            ) {
              this.props.onSuccess();
              // this.props.navigation.goBack();
            }
          }}
        />
      </SafeAreaView>
    );
  }
}

export default WebViewThatOpensLinksInNavigator;
