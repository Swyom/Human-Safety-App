import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StatusBar = ({ barStyle = 'dark-content', backgroundColor = 'transparent' }) => {
  return (
    <View style={[styles.container, { backgroundColor }]} />
  );
};

const styles = StyleSheet.create({
  container: {
    height: 0,
  },
});

export default StatusBar;
