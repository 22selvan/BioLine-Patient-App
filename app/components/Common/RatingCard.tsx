import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import SpinnerIndicator from './SpinnerIndicator';
import {COLOR} from '../../utils/Constants';

interface RatingCardProps {
  isLoading: boolean;
  selectedStars: number;
  onStarPress: (rating: number) => void;
  disabled?: boolean;
  starImage: any; // import from your constants/images
}

const RatingCard: React.FC<RatingCardProps> = ({
  isLoading,
  selectedStars,
  onStarPress,
  disabled = false,
  starImage,
}) => {
  console.log(selectedStars);
  
  return (
    <View style={styles.container}>
      {isLoading ? (
        <SpinnerIndicator size="small" color={COLOR.PRIMARY_BUTTON_COLOR} />
      ) : (
        <View style={styles.starRow}>
          {[...Array(5)].map((_, index) => (
            <TouchableOpacity
              key={index}
              disabled={disabled}
              onPress={() => onStarPress(index + 1)}
            >
              <Image
                source={starImage}
                style={[
                  styles.starIcon,
                  {
                    tintColor: index < selectedStars ? '#FFD700' : '#C0C0C0',
                  },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default RatingCard;

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    alignItems: 'center',
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  starIcon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
});
