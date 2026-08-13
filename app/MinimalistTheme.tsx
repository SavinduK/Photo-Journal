import React from 'react';
import { StyleSheet, Dimensions, View, Text, Image, TextStyle } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { ExportPageProps } from './types';

const { width } = Dimensions.get('window');

export const MinimalistTheme = ({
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
        fontSize: isCaveat ? 16 : 15,
        color: '#333333', // THEMES.minimalist.textColor
        lineHeight: 17,   // THEMES.minimalist.lineHeight
      } as TextStyle,
      strong: {
        fontFamily: isComic ? 'ComicNeue_700Bold' : isCaveat ? 'Caveat_700Bold' : selectedFont,
      } as TextStyle,
      heading1: {
        fontFamily: isComic ? 'ComicNeue_700Bold' : isCaveat ? 'Caveat_700Bold' : selectedFont,
        fontSize: 24,
        marginTop: 10,
        color: '#333333', 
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
          backgroundColor: '#F8F9FA',
          paddingLeft: 30,       
          borderWidth: 1,           
          borderColor: '#EEEEEE',   
        },
      ]}
    >
      <Text style={[styles.dateLabel, { fontFamily: selectedFont, color: '#333333' }]}>
        {pageNumber === 1 ? date : `${date} (cont.)`}
      </Text>

      {image && pageNumber === 1 && (
        <View style={styles.modernImageContainer}>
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
  page: { 
    width: width, 
    height: width * 1.414, 
    padding: 20, 
    position: 'relative' 
  },
  modernImageContainer: {
    marginTop: 15,
    width: '80%',
    alignSelf: 'center',
    padding: 5,
    borderRadius: 20,
  },
  photo: { 
    width: '100%', 
    aspectRatio: 4 / 3, 
    resizeMode: 'cover' 
  },
  dateLabel: { 
    position: 'absolute', 
    top: 15, 
    right: 25, 
    fontSize: 14, 
    opacity: 0.7 
  },
  contentContainer: { 
    flex: 1, 
    marginTop: 10 
  },
  pageFooter: { 
    position: 'absolute', 
    bottom: 20, 
    fontSize: 12, 
    color: '#bdc3c7' 
  },
});