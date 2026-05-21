import { createSlice } from '@reduxjs/toolkit';
import { SearchPatient_ToLinkService } from '../service/SearchPatient_ToLinkService';

const initialState = {
    searchPatient_ToLink: [],
};

export const SearchPatient_ToLinkSlice = createSlice({
    name: 'searchPatient_ToLink',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            SearchPatient_ToLinkService.endpoints.SearchPatient_ToLink.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------searchPatient_ToLink---------------->',
                        payload.Message,
                    );
                    state.searchPatient_ToLink = payload.Message;
                }
            },
        );
    },
});

export const { } = SearchPatient_ToLinkSlice.actions;

export default SearchPatient_ToLinkSlice.reducer;
