import {createSlice} from '@reduxjs/toolkit';
import { TermsService } from '../service/TermsAndConditionsService';

const initialState = {
  terms: [],
};

export const TermsAndConditionSlice = createSlice({
  name: 'TermsAndCondition',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      TermsService.endpoints.Terms.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------termsAndCondition---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = TermsAndConditionSlice.actions;

export default TermsAndConditionSlice.reducer;


