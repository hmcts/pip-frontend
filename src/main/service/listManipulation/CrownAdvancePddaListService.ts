import { CrownPddaListService } from './CrownPddaListService';

const crownPddaListService = new CrownPddaListService();

export class CrownAdvancePddaListService {
    public processPayload(advancePddaListData: JSON): Map<string, object[]> {
        const groupedData = new Map<string, object[]>();

        advancePddaListData['WarnedList'].CourtLists.forEach((courtList: any) => {
            courtList.WithFixedDate?.forEach((withFixDate: any) => {
                this.formatFixture(withFixDate, groupedData, false);
            });
            courtList.WithoutFixedDate?.forEach((withoutFixDate: any) => {
                this.formatFixture(withoutFixDate, groupedData, true);
            });
        });

        // Sort cases by fixed date within each group
        groupedData.forEach(cases => {
            cases.sort((a: any, b: any) => new Date(a.fixedDate).getTime() - new Date(b.fixedDate).getTime());
        });

        return groupedData;
    }

    private formatFixture(fixtureDate: any, groupedData: Map<string, object[]>, isWithoutFixeDate: boolean): any {
        fixtureDate.Fixture.forEach((fixture: any) => {
            const fixedDate = fixture.FixedDate;
            fixture.Cases.forEach((hearingCase: any) => {
                hearingCase.Hearing.forEach((hearing: any) => {
                    const hearingDescription = !isWithoutFixeDate ? hearing.HearingDescription : 'To be allocated';
                    if (!groupedData.has(hearingDescription)) {
                        groupedData.set(hearingDescription, []);
                    }

                    groupedData
                        .get(hearingDescription)!
                        .push(this.formatCaseInformation(fixedDate, hearing, hearingCase));
                });
            });
        });
    }

    private formatCaseInformation(fixedDate: any, hearing: any, hearingCase: any): any {
        const caseReference = hearingCase.CaseNumberCaTH;
        const defendantNames = hearingCase.Defendants
            ? this.formatCrownAdvanceDefendantName(hearingCase.Defendants)
            : '';
        const prosecutingAuthority = hearingCase.Prosecution?.ProsecutingAuthority
            ? hearingCase.Prosecution.ProsecutingAuthority
            : '';
        const linkedCases = hearingCase.LinkedCases?.map((linkedCase: any) => linkedCase.CaseNumber).join(', ') || '';
        const listingNotes = hearing.ListNote || '';

        return {
            fixedDate: fixedDate ? new Date(fixedDate).toLocaleDateString('en-GB') : '',
            caseReference: caseReference,
            defendantNames: defendantNames,
            prosecutingAuthority: prosecutingAuthority,
            linkedCases: linkedCases,
            listingNotes: listingNotes,
        };
    }

    private formatCrownAdvanceDefendantName(defendants: any[]): string {
        return defendants
            .map(defendant => {
                const name = crownPddaListService.formatDefendantName([defendant]);
                return name + (name && defendant.CustodyStatus === 'In custody' ? '*' : '');
            })
            .filter(name => name.length > 0)
            .join(', ');
    }
}
