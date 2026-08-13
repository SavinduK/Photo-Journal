import React, { forwardRef } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import ViewShot from 'react-native-view-shot';
import { MinimalistTheme } from './MinimalistTheme';
import { ScrapbookTheme } from './ScrapbookTheme';
import { ThemeType, ExportPageProps } from './types';

const { width } = Dimensions.get('window');
const A4_HEIGHT = width * 1.414;

// Mapping themes to components
const ThemeComponents: Record<ThemeType, React.FC<ExportPageProps>> = {
  scrapbook: ScrapbookTheme,
  minimalist: MinimalistTheme, // Fallback or separate file
};

// Logic to split text into pages
const paginateMarkdown = (text: string, firstPageLimit: number, standardLimit: number) => {
  const lines = text.split('\n');
  const pages: string[] = [];
  let currentLines: string[] = [];
  let virtualLineCount = 0;
  let currentLimit = firstPageLimit;
  const CHARS_PER_LINE = 45;

  lines.forEach((line) => {
    const visualLinesInThisRow = Math.max(1, Math.ceil(line.length / CHARS_PER_LINE));
    if (virtualLineCount + visualLinesInThisRow > currentLimit && currentLines.length > 0) {
      pages.push(currentLines.join('\n').trim());
      currentLines = [];
      virtualLineCount = 0;
      currentLimit = standardLimit;
    }
    currentLines.push(line);
    virtualLineCount += visualLinesInThisRow;
  });
  if (currentLines.length > 0) pages.push(currentLines.join('\n').trim());
  return pages;
};

const ExportPageWrapper = forwardRef<ViewShot, ExportPageProps & { theme: ThemeType }>(
  (props, ref) => {
    const SelectedTheme = ThemeComponents[props.theme];
    return (
      <ViewShot ref={ref} options={{ format: 'jpg', quality: 0.9 }}>
        <View style={{ width, height: A4_HEIGHT }}>
          <SelectedTheme {...props} />
        </View>
      </ViewShot>
    );
  }
);

export const ExportTemplate = ({ date, image, text, selectedFont, pageRefs, theme }: any) => {
  const chunks = paginateMarkdown(text, image ? 15 : 25, 25);

  return (
    <View style={styles.hiddenContainer}>
      {chunks.map((content, index) => (
        <ExportPageWrapper
          key={index}
          ref={(el) => { if (pageRefs.current) pageRefs.current[index] = el; }}
          theme={theme}
          date={date}
          image={image}
          text={content}
          selectedFont={selectedFont}
          pageNumber={index + 1}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  hiddenContainer: { position: 'absolute', left: -width * 2, opacity: 0 }
});