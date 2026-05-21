import { createSlice } from '@reduxjs/toolkit';
import { AddPatientService } from '../service/AddPatientService';

const initialState = {
    addPatient: [],
};

export const AddPatientSlice = createSlice({
    name: 'addPatient',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            AddPatientService.endpoints.AddPatient.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------AddPatient---------------->',
                        payload.Message,
                    );
                    state.addPatient = payload.Message;
                }
            },
        );
    },
});

export const { } = AddPatientSlice.actions;

export default AddPatientSlice.reducer;


