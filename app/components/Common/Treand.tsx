import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  Vibration,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Svg, Rect, Text as TextSVG, Circle, Line, Defs, LinearGradient, Stop } from 'react-native-svg';

// import {Rect, Text as TextSVG, Svg} from 'react-native-svg';
import Header from './Header';
import { ScrollView } from 'react-native-gesture-handler';
import {FONT_FAMILY, COLOR} from '../../utils/Constants';
import { SafeAreaView } from 'react-native-safe-area-context';

// import { ChevronLeft, ChevronDown, Bell, ShoppingCart, AlertTriangle, FileText, Home, Calendar, User } from 'react-native-feather';
const isiPhoneX =()=> {
    if (height === 812) {
      // iPhone X / iPhone XS
      return true;
    } else if (height === 896) {
      // iPhone XS Max / iPhone XR
      return true;
    } else {
      return false;
    }
  }

const deviceHeight = isiPhoneX()
  ? 667
  : Dimensions.get('window').height;

const { width,height } = Dimensions.get('window');

const Treand = ({data,isLandscape,reference}) => {
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, value: 0, date: '' });
  const animatedValue = new Animated.Value(0);

  const landscapeWidth = Math.max(width, height);
const landscapeHeight = Math.min(width, height);
const scrollRef = useRef(null)


  useEffect(() => {
    // Animation for chart rendering
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

   useEffect(() => {
    // Automatically scroll to the start (x = 0)
    scrollRef?.current?.scrollTo({x: 0, animated: false});
  }, []);

const renderAllTooltips = () => {
  if (!data?.datasets?.[0]?.data) return null;

  const values = data.datasets[0].data;
  const chartWidth =data.datasets[0].data.length > 4 ? Math.max(width, data.datasets[0].data.length * 60) :  300
  const chartHeight = 400;
  const maxValue = Math.max(...values);
  const tooltipWidth = 50; // assumed average width of tooltip
   const tooltipHeight = 24;

  return values.map((value, index) => {
    const x = (chartWidth / (values.length - 1)) * index;
    const y = chartHeight - (value / maxValue) * chartHeight;

    // Clamp to stay within the chart horizontally
    const left = Math.min(
      Math.max(x - tooltipWidth / 2, 0),
      chartWidth - tooltipWidth
    );

     const top = Math.max(y - tooltipHeight - 6, 0);

    return (
      <View
        key={`tooltip-${index}`}
        style={{
          position: 'absolute',
          left,
          top,
          width: tooltipWidth,
          backgroundColor: COLOR.PRIMARY_BUTTON_COLOR,
          paddingHorizontal: 4,
          paddingVertical: 2,
          marginLeft:data.datasets[0].data.length > 1 ? 80 :"",
        //    marginRight:20,
          borderRadius: 4,
          alignItems: 'center',
        }}>
        <Text
          style={{
            color: 'white',
            fontSize: 10,
            textAlign: 'center',
          }}>
          {value}
        </Text>
      </View>
    );
  });
};



  return (
    <SafeAreaView style={styles.container}>
      {/* Chart */}
        <View style={{ position: 'relative' }}>
        {/* <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
            <LineChart
            data={data}
            width={Math.max(width, data.datasets[0].data.length * 60)} // Dynamic width
            height={400}
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                decimalPlaces: 2,
                strokeWidth: 2,
                color: (opacity = 1) => `#4834d4`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                borderRadius: 16,
                },
                propsForDots: {
                r: '8',
                strokeWidth: '2',
                stroke: COLOR.PRIMARY_BUTTON_COLOR,
                fill:COLOR.PRIMARY_BUTTON_COLOR,
                },
                propsForBackgroundLines: {
                strokeDasharray: '',
                stroke: '#e0e0e0',
                strokeWidth: 1,
                },
                fillShadowGradient: '#9B71AA',
                fillShadowGradientOpacity: 0.7,
            }}
             bezier
            style={styles.chart}
            withInnerLines={true}
            withOuterLines={true}
            withVerticalLines={false}
            withHorizontalLines={true}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            fromZero={true}
            onDataPointClick={({ value, dataset, getColor, x, y, index }) => {
                setTimeout(() => {
                Vibration.vibrate(10);
                setTooltipPos({
                    x,
                    y,
                    visible: true,
                    value,
                    date: dataset.dates[index],
                });
                }, 50);
            }}
            />
            {renderAllTooltips()}
        </View>
        </ScrollView> */}
 <ScrollView contentContainerStyle={{paddingHorizontal: 10}} horizontal showsHorizontalScrollIndicator={false} ref={scrollRef}>
      <LineChart
       
        data={data}
        width={data.datasets[0].data.length < 5 ? isLandscape ? 700 : 450 : data.datasets[0].data.length * 110}
        height={deviceHeight / 2.7}
        // fromZero
        bezier
        withDots
        segments={5}
        withShadow={true} // Enable shadow fill
        withInnerLines={false}
        withOuterLines={true}
        withVerticalLabels={true} // show X-axis labels
        withHorizontalLabels={true} // show Y-axis labels
        renderDotContent={({ x, y, index }) => {
          const value = data.datasets[0].data[index];
          return (
            <Svg key={index}>
              <TextSVG
                x={x + 16}
                y={y - 5}
                fill={COLOR.PRIMARY_BUTTON_COLOR}
                fontSize="13"
                fontWeight="bold"
                textAnchor="middle">
                {value}
              </TextSVG>
            </Svg>
          );
        }}
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          
          fillShadowGradient: '#9B71AA', // Shadow fill color
          fillShadowGradientOpacity: 0.5, // Opacity for area below line
                color: (opacity = 1) => COLOR.PRIMARY_BUTTON_COLOR,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          propsForDots: {
            r: '5',
            strokeWidth: '2',
            stroke: COLOR.PRIMARY_BUTTON_COLOR,
          },
        }}
        decorator={() => (
          <Svg>
            <LinearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={COLOR.PRIMARY_BUTTON_COLOR} />
              <Stop offset="50%" stopColor={COLOR.PRIMARY_BUTTON_COLOR} />
              <Stop offset="100%" stopColor={COLOR.PRIMARY_BUTTON_COLOR} />
            </LinearGradient>

                  <Line
        x1="0"
        y1={height }  // Adjust Y to match X-axis placement
        x2={width}
        y2={height - 40}
        stroke="#ccc"
        strokeWidth="1"
      />
          </Svg>
        )}
      />
    </ScrollView>


       

        </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding:20
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  verticalLine: {
    position: 'absolute',
    top: 30,
    width: 1,
    height: 240,
    backgroundColor: '#666',
    borderStyle: 'dashed',
  },
 
});

export default Treand;