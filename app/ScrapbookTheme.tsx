import React from 'react';
import { StyleSheet, Dimensions, View, Text, Image, TextStyle, ViewStyle } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { ExportPageProps } from './types';

const { width } = Dimensions.get('window');

export const ScrapbookTheme = ({
  date,
  image,
  text,
  selectedFont,
  pageNumber,
}: ExportPageProps) => {
  
  const getMarkdownStyles = () => {
    const isComic = selectedFont.includes('Comic');
    const isCaveat = selectedFont.includes('Caveat');

    return {
      body: {
        fontFamily: selectedFont,
        fontSize: isCaveat ? 18 : 15,
        color: '#2c3e50',
        lineHeight: 16,  
      } as TextStyle,
      strong: {
        fontFamily: isComic ? 'ComicNeue_700Bold' : isCaveat ? 'Caveat_700Bold' : selectedFont,
      } as TextStyle,
      heading1: {
        fontFamily: isComic ? 'ComicNeue_700Bold' : isCaveat ? 'Caveat_700Bold' : selectedFont,
        fontSize: 24,
        marginTop: 10,
        color: '#2c3e50', 
      } as TextStyle,
      bullet_list: {
        marginTop: 10,
        marginBottom: 10,
      } as TextStyle,
      ordered_list: {
        marginTop: 10,
        marginBottom: 10,
      } as TextStyle,
      list_item: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginBottom: 5, 
      } as TextStyle,
      bullet_list_icon: {
        marginRight: 10, 
      } as TextStyle,
      bullet_list_content: {
        flex: 1,
      } as TextStyle,
    };
  };

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: '#FDF5E6',
          paddingLeft: 60,           
          borderWidth: 0,           
          borderColor: 'transparent',
        },
      ]}
    >
      <Text style={[styles.dateLabel, { fontFamily: selectedFont, color: '#2c3e50' }]}>
        {pageNumber === 1 ? date : `${date} (cont.)`}
      </Text>

      <View style={styles.binder}>
        {[...Array(18)].map((_, i) => (
          <View key={i} style={styles.ringContainer}>
            <View style={[styles.hole]} />
            <View style={[styles.ring, { backgroundColor: '#bdc3c7' }]} />
          </View>
        ))}
      </View>

      {image && pageNumber === 1 && (
        <View style={styles.polaroid}>
          <Image source={{ uri: image }} style={styles.photo} />
        </View>
      )}

      <View style={styles.contentContainer}>
        <Markdown style={getMarkdownStyles()}>{text}</Markdown>
      </View>

      <Text
        style={[
          styles.pageFooter,
          {
            fontFamily: selectedFont,
            textAlign: 'center', 
            right: width / 2 - 10, 
          },
        ]}
      >
        {pageNumber}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  page: { width: width, height: width * 1.414, padding: 20, position: 'relative' },
  binder: {position: 'absolute',left: 15,top: 30,bottom: 30,justifyContent: 'space-between',},
  ringContainer: { height: 20, justifyContent: 'center' },
  hole: {width: 8,height: 10,borderRadius: 5,backgroundColor: '#d1ccc0',} ,
  ring: {width: 24,height: 4,position: 'absolute',left: -8,borderRadius: 10,borderWidth: 0.5,borderColor: '#95a5a6',},
  polaroid: {backgroundColor: 'white',padding: 10,paddingBottom: 30,elevation: 8,shadowColor: '#000',shadowOpacity: 0.2,
    shadowRadius: 5,shadowOffset: { width: 2, height: 4 },transform: [{ rotate: '1.5deg' }],marginTop: 10,alignSelf: 'center',width: '85%',},
  photo: { width: '100%', aspectRatio: 4 / 3, resizeMode: 'cover' },
  dateLabel: { position: 'absolute', top: 15, right: 25, fontSize: 14, opacity: 0.7 },
  contentContainer: { flex: 1, marginTop: 10 },
  pageFooter: { position: 'absolute', bottom: 20, fontSize: 12, color: '#bdc3c7' },
});