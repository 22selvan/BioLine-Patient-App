import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { usePackageMutation } from '../../redux/service/PackageListService';
import {useTranslation} from 'react-i18next';

const pageCount = 10;

const SearchComponent = () => {
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [packageList, setPackageList] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMoreData, setHasMoreData] = useState(true);
  const navigation = useNavigation();
  const route = useRoute();
      const {t} = useTranslation();
  const initialSearch = route?.params?.searchText || '';

  const [packageAPIReq] = usePackageMutation();

  useFocusEffect(() => {
    navigation.setOptions({ headerShown: false });
  });

  useEffect(() => {
    if (initialSearch) {
      setSearchText(initialSearch);
      fetchOrganList(0, initialSearch, '');
    }
  }, [initialSearch]);

  const fetchOrganList = async (page: number, searchText: string, Org_Code: string) => {
    if (!hasMoreData || loading) return;
    setLoading(true);

    try {
      const SelectedFirmNo = await AsyncStorage.getItem('FirmNo');
      const parsedFirmNo = SelectedFirmNo ? JSON.parse(SelectedFirmNo) : null;

      const selectedUser = await AsyncStorage.getItem('selectedUser');
      const parsedUser = selectedUser ? JSON.parse(selectedUser) : null;

      console.log(parsedUser,"parsedUser-------------->");
      const obj = {
        Firm_No: parsedFirmNo,
        Service_Type: 'P',
        Search_Text: searchText,
        Client_Type: 'S',
        Ref_Type: 'S',
        Ref_Code: '00000000',
        Coverage_Percent: '0',
        Offer_Amount: '1',
        Organ_Code: "",
        Start_Index: page,
        Page_Count: pageCount,
        ServiceFilter: 'P',
        Gender_Code: parsedUser?.Pt_Gender_Code,
        Pt_Code: parsedUser?.Pt_Code,
        Nationality: parsedUser?.Pt_Nationality,
        Discount_Percentage: parsedUser?.Discount_Percentage,
      };
      console.log(obj,"obj");

      const result = await packageAPIReq(obj).unwrap();

      if (
        result?.SuccessFlag === 'false' &&
        result?.Code === 404 &&
        result?.Message?.[0]?.Message === 'No data found.'
      ) {
        setHasMoreData(false);
      } else {
        const newItems = result.Message;
        setSuggestions(newItems);
        setPackageList(prev => {
          const existingIds = new Set(prev.map(item => item.Package_Id));
          const filteredItems = newItems.filter(
            item => !existingIds.has(item.Package_Id)
          );
          return [...prev, ...filteredItems];
        });
        setPage(prev => prev + pageCount);
      }
    } catch (err) {
      console.log('Failed to fetch organ list:', err);
      setHasMoreData(false);
    } finally {
      setLoading(false);
    }
  };

  const onSearchChange = (text: string) => {
    setSearchText(text);
    if (text.length > 2) {
      fetchOrganList(0, text, '');
    } else {
      setSuggestions([]);
    }
  };

  const onClearSearch = () => {
    setSearchText('');
    setSuggestions([]);
  };

  const onSelectSuggestion = (item: any) => {
    setSearchText(item.Package_Name || item.Service_Name);
    setSuggestions([]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      <View style={styles.header}>
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder={t("Search for tests or packages")}
            placeholderTextColor="#999"
            style={styles.input}
            value={searchText}
            onChangeText={onSearchChange}
            autoFocus
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={onClearSearch} style={styles.clearBtn}>
              <Text style={styles.clearText}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={suggestions}
        keyExtractor={(item) => item.Service_Code.toString()}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => onSelectSuggestion(item)}
            style={styles.suggestionItem}
          >
            <Text style={styles.suggestionText}>{item.Service_Name}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

export default SearchComponent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 10,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    //paddingHorizontal: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  input: {
    flex: 1,
    height: 45,
    fontSize: 16,
    color: '#000',
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  clearText: {
    fontSize: 20,
    color: '#666',
  },
  suggestionItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
  },
  backBtn: {
    position: 'absolute',
    bottom: 10,
    left: 20,
    right: 20,
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  backText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
