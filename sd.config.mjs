import StyleDictionary from 'style-dictionary';

const sd = new StyleDictionary({
  source: ['tokens/**/*.json'],
  preprocessors: [],
  platforms: {
    css: {
      transformGroup: 'css',
      files: [
        {
          destination: 'app/tokens.css',
          format: 'css/variables',
          options: {
            selector: ':root',
            outputReferences: false,
          },
        },
      ],
    },
  },
});

await sd.buildAllPlatforms();
