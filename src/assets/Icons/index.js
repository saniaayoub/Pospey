import { createIconSet } from 'react-native-vector-icons';
import glyphMap from 'react-native-vector-icons/glyphmaps/MaterialIcons.json';

const MaterialIconsWindows = createIconSet(glyphMap, 'Material Icons', 'MaterialIcons.ttf');

<MaterialIconsWindows name="home" size={30} color="black" />