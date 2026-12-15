import { UserCommunication } from 'models/UserCommunication';
import { PipRequest } from 'models/request/PipRequest';
import { Response as ExpressResponse } from 'express';
import { UserCommunicationRequests } from '../resources/requests/UserCommunicationRequests';
import welshJurisdictionLookup from '../resources/welshJurisdictionLookup.json';
import jurisdictionLookup from '../resources/jurisdictionTypeLookup.json';
import { LocationService } from './LocationService';
import { cloneDeep } from 'lodash';

const userCommunicationRequest = new UserCommunicationRequests();
const locationService = new LocationService();

export class UserCommunicationManagementService {
    /**
     * Returns the headers for the user communication management table.
     */
    public getTableHeaders() {
        return [
            { text: 'Message', classes: 'govuk-!-padding-top-0' },
            { text: 'Type of communication', classes: 'govuk-!-padding-top-0' },
            { text: 'Group', classes: 'govuk-!-padding-top-0' },
            { text: 'Actions', classes: 'govuk-!-padding-top-0' },
        ];
    }

    public async fetchAllUserCommunication(
        language: string,
        typeOfCommunicationValues: any = {},
        groupValues: any = {}
    ): Promise<Array<any>> {
        return this.initialiseUserCommunicationWithLanguage(
            await userCommunicationRequest.getAllUserCommunications(),
            language,
            typeOfCommunicationValues,
            groupValues
        );
    }

    public fetchUserCommunicationFormErrors(formData): any | null {
        const errors = {
            bannerMessageError: !formData?.bannerMessage,
            typeOfCommunicationError: !formData?.typeOfCommunication,
        };
        return errors.bannerMessageError || errors.typeOfCommunicationError ? errors : null;
    }

    public async createUserCommunication(formData, userId): Promise<any> {
        return await userCommunicationRequest.createUserCommunication(
            this.formatUserCommunicationPayload(formData),
            userId
        );
    }

    public fetchUserCommunicationSummary(
        formData,
        language: string,
        typeOfCommunicationValues: any = {},
        groupValues: any = {}
    ): any[] {
        const errors = this.fetchUserCommunicationFormErrors(formData);
        if (!errors) {
            const formattedUserCommunication = this.formatUserCommunicationPayload(formData);
            const group = UserCommunicationManagementService.getGroupByAudienceType(formattedUserCommunication);
            const translatedGroup = UserCommunicationManagementService.translateGroup(
                formData.typeOfCommunication,
                group,
                groupValues,
                language
            );
            const editLink = formData.userCommunicationId
                ? `/edit-user-communication?id=${formData.userCommunicationId}`
                : '/create-user-communication';

            return [
                [
                    {
                        text:
                            language === 'cy' && formData.bannerMessageWelsh
                                ? formData.bannerMessageWelsh
                                : formData.bannerMessage,
                    },
                    {
                        text: typeOfCommunicationValues[formData.typeOfCommunication] || formData.typeOfCommunication,
                    },
                    {
                        text: translatedGroup.join(', '),
                    },
                    {
                        html: `<a class="govuk-link" href="${editLink}">Edit</a>`,
                    },
                ],
            ];
        }
        return [[]];
    }

    public async getFormDataById(userCommunicationId: string, requester: string): Promise<any> {
        const userCommunication = await userCommunicationRequest.getUserCommunicationById(
            userCommunicationId,
            requester
        );
        return userCommunication
            ? {
                  userCommunicationId: userCommunication.id,
                  bannerMessage: userCommunication.message,
                  bannerMessageWelsh: userCommunication.welshMessage,
                  typeOfCommunication: userCommunication.audienceType,
                  userProvenances: userCommunication.userProvenances,
                  userRoles: userCommunication.userRoles,
                  venues: userCommunication.venues,
                  subJurisdictions: userCommunication.subJurisdictions,
              }
            : {};
    }

    public async updateUserCommunication(formData: any, userCommunicationId: string, requester: string): Promise<any> {
        return await userCommunicationRequest.updateUserCommunication(
            this.formatUserCommunicationPayload(formData),
            userCommunicationId,
            requester
        );
    }

    public async deleteUserCommunication(userCommunicationId: string, requester: string): Promise<boolean> {
        return await userCommunicationRequest.deleteUserCommunication(userCommunicationId, requester);
    }

    private initialiseUserCommunicationWithLanguage(
        userCommunications: Array<UserCommunication>,
        language: string,
        typeOfCommunicationValues: any = {},
        groupValues: any = {}
    ): any[] {
        const userCommunicationsBasedOnLanguage = [];
        userCommunications.forEach(value => {
            const group = UserCommunicationManagementService.getGroupByAudienceType(value);
            const translatedGroup = UserCommunicationManagementService.translateGroup(
                value.audienceType,
                group,
                groupValues,
                language
            );

            const userCommunicationRow = [
                {
                    text: language === 'cy' && value['welshMessage'] ? value.welshMessage : value.message,
                },
                {
                    text: typeOfCommunicationValues[value.audienceType] || value.audienceType,
                },
                {
                    text: translatedGroup.join(', '),
                },
                {
                    html: `<a class="govuk-link" href="/edit-user-communication?id=${value.id}">Edit</a>
                        <a class="govuk-link" href="/delete-user-communication?id=${value.id}">Delete</a>`,
                },
            ];

            userCommunicationsBasedOnLanguage.push(userCommunicationRow);
        });

        return userCommunicationsBasedOnLanguage;
    }

    private static translateGroup(audienceType: string, group: string[], groupValues: any, language: string) {
        const translatedGroup = group.map(g => {
            if (audienceType === 'USER_ROLE') {
                return groupValues.roles?.[g] || g;
            }
            if (audienceType === 'USER_PROVENANCE') {
                return groupValues.provenances?.[g] || g;
            }
            if (audienceType === 'VENUE') {
                return groupValues.venues?.[g] || g;
            }
            if (audienceType === 'JURISDICTION') {
                return language === 'cy' && welshJurisdictionLookup[g] ? welshJurisdictionLookup[g] : g;
            }
            return g;
        });
        return translatedGroup.sort((a, b) => a.localeCompare(b, language));
    }

    private static getGroupByAudienceType(userCommunication: any) {
        let group: Array<string>;
        switch (userCommunication.audienceType) {
            case 'USER_PROVENANCE':
                group = userCommunication.userProvenances;
                break;
            case 'USER_ROLE':
                group = userCommunication.userRoles;
                break;
            case 'VENUE':
                group = userCommunication.venues;
                break;
            case 'JURISDICTION':
                group = userCommunication.subJurisdictions;
                break;
            default:
                group = [];
        }
        return group;
    }

    private formatUserCommunicationPayload(formData) {
        return {
            id: formData.userCommunicationId,
            message: formData.bannerMessage,
            welshMessage: formData.bannerMessageWelsh ? formData.bannerMessageWelsh : null,
            audienceType: formData.typeOfCommunication,
            userProvenances: formData.userProvenances || [],
            userRoles: formData.userRoles || [],
            venues: formData.venues || [],
            subJurisdictions: formData.subJurisdictions || [],
        };
    }

    public getSortedJurisdictionLookup(language: string): object {
        const sortedLookup = {};
        const keys = Object.keys(jurisdictionLookup).sort((a, b) => {
            const labelA = language === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
            const labelB = language === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
            return labelA.localeCompare(labelB, language);
        });

        keys.forEach(key => {
            sortedLookup[key] = [...jurisdictionLookup[key]].sort((a, b) => {
                const labelA = language === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
                const labelB = language === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
                return labelA.localeCompare(labelB, language);
            });
        });
        return sortedLookup;
    }

    public sortSubJurisdictions(subJurisdictions: string[], language: string): string[] {
        return [...subJurisdictions].sort((a, b) => {
            const labelA = language === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
            const labelB = language === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
            return labelA.localeCompare(labelB, language);
        });
    }

    public generateSubJurisdictions(body: any): string[] {
        let selectedJurisdictions = [];
        if (body.Jurisdiction) {
            selectedJurisdictions = Array.isArray(body.Jurisdiction) ? body.Jurisdiction : [body.Jurisdiction];
        }
        const subJurisdictions = [];

        // Add main jurisdictions to the list
        selectedJurisdictions.forEach(j => subJurisdictions.push(j));

        // Add sub-jurisdictions for each selected main jurisdiction
        selectedJurisdictions.forEach(j => {
            const subs = body[j];
            if (subs) {
                if (Array.isArray(subs)) {
                    subs.forEach(s => subJurisdictions.push(s));
                } else {
                    subJurisdictions.push(subs);
                }
            }
        });
        return subJurisdictions;
    }

    public async getSummaryViewData(req: PipRequest, i18n: any, displayError = false): Promise<any> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const venueMap = {};
        if (formData.typeOfCommunication === 'VENUE') {
            const venues = await locationService.fetchAllLocations(req.lng);
            venues.forEach(v => {
                venueMap[v.locationId] = v.name;
            });
        }

        return {
            ...cloneDeep(i18n),
            header: this.getTableHeaders(),
            userCommunicationData: this.fetchUserCommunicationSummary(
                formData,
                req.lng,
                i18n['typeOfCommunicationValues'],
                {
                    roles: i18n['roles'],
                    provenances: i18n['provenances'],
                    venues: venueMap,
                }
            ),
            displayError,
        };
    }

    public async buildDeleteViewData(
        userCommunication: any,
        language: string,
        i18n: any,
        displayError = false
    ): Promise<any> {
        const venueMap = {};
        if (userCommunication.typeOfCommunication === 'VENUE') {
            const venues = await locationService.fetchAllLocations(language);
            venues.forEach(v => {
                venueMap[v.locationId] = v.name;
            });
        }

        return {
            ...cloneDeep(i18n),
            header: this.getTableHeaders().slice(0, 3),
            userCommunicationData: this.fetchUserCommunicationSummary(
                userCommunication,
                language,
                i18n['typeOfCommunicationValues'],
                {
                    roles: i18n['roles'],
                    provenances: i18n['provenances'],
                    venues: venueMap,
                }
            ).map(row => row.slice(0, 3)),
            userCommunicationId: userCommunication.userCommunicationId,
            displayError,
        };
    }

    public getJurisdictionViewData(req: PipRequest, i18n: any): any {
        return this.getSelectionViewData(req, i18n, 'subJurisdictions', this.getJurisdictionAdditionalData(req));
    }

    public getJurisdictionAdditionalData(req: PipRequest): any {
        return {
            jurisdictionLookup: this.getSortedJurisdictionLookup(req.lng),
            welshJurisdictionLookup,
        };
    }

    public async getVenueViewData(req: PipRequest, i18n: any): Promise<any> {
        return this.getSelectionViewData(req, i18n, 'venues', await this.getVenueAdditionalData(req));
    }

    public async getVenueAdditionalData(req: PipRequest): Promise<any> {
        const alphabetisedList = await locationService.generateAlphabetisedAllCourtList(req.lng);
        return { alphabetisedList };
    }

    public validateJurisdictionSelections(body: any): boolean {
        let selectedJurisdictions = [];
        if (body.Jurisdiction) {
            selectedJurisdictions = Array.isArray(body.Jurisdiction) ? body.Jurisdiction : [body.Jurisdiction];
        }

        if (selectedJurisdictions.length === 0) {
            return false;
        }

        for (const j of selectedJurisdictions) {
            const subs = body[j];
            if (!subs || (Array.isArray(subs) && subs.length === 0)) {
                return false;
            }
        }
        return true;
    }

    public getJurisdictionSelections(req: PipRequest): string[] {
        if (!this.validateJurisdictionSelections(req.body)) {
            return [];
        }
        let subJurisdictions = this.generateSubJurisdictions(req.body);
        if (subJurisdictions.length > 0) {
            subJurisdictions = this.sortSubJurisdictions(subJurisdictions, req.lng);
        }
        return subJurisdictions;
    }

    public updateFormDataCookie(req: PipRequest, res: ExpressResponse, propertyName: string, values: any[]): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        formData[propertyName] = values;
        res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
    }

    public getSelectionViewData(req: PipRequest, i18n: any, propertyName: string, additionalData = {}): any {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        return {
            ...cloneDeep(i18n),
            [propertyName]: formData[propertyName] || [],
            ...additionalData,
        };
    }

    public getSelectedValues(body: any, propertyName: string): any[] {
        const value = body[propertyName];
        if (value) {
            return Array.isArray(value) ? value : [value];
        }
        return [];
    }

    public getRedirectUrl(typeOfCommunication: string, isEdit: boolean): string {
        const prefix = isEdit ? '/edit-user-communication' : '/create-user-communication';
        switch (typeOfCommunication) {
            case 'JURISDICTION':
                return `${prefix}-jurisdiction`;
            case 'USER_ROLE':
                return `${prefix}-role`;
            case 'USER_PROVENANCE':
                return `${prefix}-provenance`;
            case 'VENUE':
                return `${prefix}-venue`;
            default:
                return `${prefix}-summary`;
        }
    }
}
