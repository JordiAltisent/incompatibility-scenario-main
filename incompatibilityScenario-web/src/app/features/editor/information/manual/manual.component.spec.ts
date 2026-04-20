import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ManualCreationComponent, EnvironmentRow } from './manual.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { Assessment, emptyAssessment } from 'src/app/features/assessment';

describe('ManualCreationComponent', () => {
  let component: ManualCreationComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let router: jest.Mocked<Router>;

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(async () => {
    const mockAssessment: Assessment = { ...emptyAssessment };

    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(() => mockAssessment),
      setSbbs: jest.fn(),
      setExistingSpecifications: jest.fn(),
      setNewSpecification: jest.fn(),
      saveInLocalStorage: jest.fn(),
      setManual: jest.fn(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ManualCreationComponent],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;

    component = TestBed.createComponent(ManualCreationComponent).componentInstance;
  });

  describe('initialization', () => {
    it('should initialize with empty environment rows', () => {
      expect(component.environmentRows).toEqual([]);
    });

    it('should initialize rowCounter to 0', () => {
      expect(component['rowCounter']).toBe(0);
    });
  });

  describe('ngOnInit', () => {
    it('should call getFromLocalStorage', () => {
      component.ngOnInit();
      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
    });

    it('should populate rows from assessment RIE data', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        rieSbbs: ['SBB1', 'SBB2'],
        rieSpecifications: ['Spec1', 'Spec2'],
      };
      assessmentService.getFromLocalStorage.mockReturnValue(mockAssessment);

      component.ngOnInit();

      expect(component.environmentRows.length).toBe(2); // 2 from data
      expect(component.environmentRows[0].sbb).toBe('SBB1');
      expect(component.environmentRows[0].existingSpecification).toBe('Spec1');
      expect(component.environmentRows[1].sbb).toBe('SBB2');
      expect(component.environmentRows[1].existingSpecification).toBe('Spec2');
    });

    it('should handle empty RIE data', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        rieSbbs: [],
        rieSpecifications: [],
      };
      assessmentService.getFromLocalStorage.mockReturnValue(mockAssessment);

      component.ngOnInit();

      expect(component.environmentRows.length).toBe(0);
    });

    it('should mark row as selected if newSpecification matches', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        rieSbbs: ['SBB1', 'SBB2'],
        rieSpecifications: ['Spec1', 'Spec2'],
        newSpecification: 'Spec1',
      };
      assessmentService.getFromLocalStorage.mockReturnValue(mockAssessment);

      component.ngOnInit();

      expect(component.environmentRows[0].selectedForCandidate).toBe(true);
      expect(component.environmentRows[0].newCandidateSpecification).toBe('Spec1');
    });

    it('should not mark any row if newSpecification does not match', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        rieSbbs: ['SBB1'],
        rieSpecifications: ['Spec1'],
        newSpecification: 'NonExistent',
      };
      assessmentService.getFromLocalStorage.mockReturnValue(mockAssessment);

      component.ngOnInit();

      expect(component.environmentRows[0].selectedForCandidate).toBe(false);
    });
  });

  describe('onNavigateBack', () => {
    it('should navigate to editor/information', () => {
      component.onNavigateBack();
      expect(router.navigate).toHaveBeenCalledWith(['editor/information']);
    });
  });

  describe('addEnvironmentRow', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should add new row with empty values', () => {
      const initialLength = component.environmentRows.length;
      component.addEnvironmentRow(false);

      expect(component.environmentRows.length).toBe(initialLength + 1);
      expect(component.environmentRows[component.environmentRows.length - 1].sbb).toBe('');
      expect(component.environmentRows[component.environmentRows.length - 1].existingSpecification).toBe('');
      expect(component.environmentRows[component.environmentRows.length - 1].selectedForCandidate).toBe(false);
    });

    it('should save to local storage when saveToStorage is true', () => {
      assessmentService.saveInLocalStorage.mockClear();
      component.addEnvironmentRow(true);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should not save to local storage when saveToStorage is false', () => {
      assessmentService.saveInLocalStorage.mockClear();
      component.addEnvironmentRow(false);

      expect(assessmentService.saveInLocalStorage).not.toHaveBeenCalled();
    });

    it('should generate unique IDs for rows', () => {
      component.addEnvironmentRow(false);
      const firstId = component.environmentRows[component.environmentRows.length - 1].id;
      component.addEnvironmentRow(false);
      const secondId = component.environmentRows[component.environmentRows.length - 1].id;

      expect(firstId).not.toBe(secondId);
    });
  });

  describe('trackByRowId', () => {
    it('should return row id', () => {
      const row: EnvironmentRow = {
        id: 'test_id',
        sbb: 'SBB1',
        existingSpecification: 'Spec1',
        selectedForCandidate: false,
      };

      const result = component.trackByRowId(0, row);

      expect(result).toBe('test_id');
    });
  });

  describe('removeEnvironmentRow', () => {
    beforeEach(() => {
      component.ngOnInit();
      component.addEnvironmentRow(false);
      component.addEnvironmentRow(false);
    });

    it('should remove row by id', () => {
      const rowToRemove = component.environmentRows[1];
      const initialLength = component.environmentRows.length;

      component.removeEnvironmentRow(rowToRemove.id);

      expect(component.environmentRows.length).toBe(initialLength - 1);
      expect(component.environmentRows.find(r => r.id === rowToRemove.id)).toBeUndefined();
    });

    it('should save to local storage after removal', () => {
      assessmentService.saveInLocalStorage.mockClear();
      const rowToRemove = component.environmentRows[0];

      component.removeEnvironmentRow(rowToRemove.id);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should not remove anything if id does not exist', () => {
      const initialLength = component.environmentRows.length;

      component.removeEnvironmentRow('non_existent_id');

      expect(component.environmentRows.length).toBe(initialLength);
    });
  });

  describe('selectRowForCandidate', () => {
    beforeEach(() => {
      component.environmentRows = [
        { id: 'row_0', sbb: 'SBB1', existingSpecification: 'Spec1', selectedForCandidate: false, newCandidateSpecification: '' },
        { id: 'row_1', sbb: 'SBB2', existingSpecification: 'Spec2', selectedForCandidate: false, newCandidateSpecification: '' },
        { id: 'row_2', sbb: 'SBB3', existingSpecification: 'Spec3', selectedForCandidate: false, newCandidateSpecification: '' },
      ];
      assessmentService.saveInLocalStorage.mockClear();
    });

    it('should mark selected row as selected', () => {
      const row = component.environmentRows[0];
      row.newCandidateSpecification = 'Test Spec';

      component.selectRowForCandidate(row);

      expect(row.selectedForCandidate).toBe(true);
    });

    it('should unmark all other rows', () => {
      const row = component.environmentRows[0];
      const otherRows = component.environmentRows.filter(r => r !== row);

      component.selectRowForCandidate(row);

      otherRows.forEach(r => {
        expect(r.selectedForCandidate).toBe(false);
      });
    });

    it('should clear newCandidateSpecification for other rows', () => {
      component.environmentRows[0].newCandidateSpecification = 'Spec1';
      component.environmentRows[1].newCandidateSpecification = 'Spec2';

      const row = component.environmentRows[0];
      component.selectRowForCandidate(row);

      expect(component.environmentRows[1].newCandidateSpecification).toBe('');
    });

    it('should save to local storage', () => {
      component.selectRowForCandidate(component.environmentRows[0]);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });
  });

  describe('getFormData', () => {
    beforeEach(() => {
      component.environmentRows = [
        { id: 'row_0', sbb: 'SBB1', existingSpecification: 'Spec1', selectedForCandidate: false, newCandidateSpecification: '' },
        { id: 'row_1', sbb: 'SBB2', existingSpecification: 'Spec2', selectedForCandidate: false, newCandidateSpecification: '' },
      ];
    });

    it('should return all environment rows', () => {
      const formData = component.getFormData();

      expect(formData.currentEnvironment.length).toBe(component.environmentRows.length);
    });

    it('should return null candidateSpecification if no row is selected', () => {
      const formData = component.getFormData();

      expect(formData.candidateSpecification).toBeNull();
    });

    it('should return candidateSpecification with selected row data', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.sbb = 'SBB1';
      row.existingSpecification = 'Spec1';
      row.newCandidateSpecification = 'NewSpec1';

      const formData = component.getFormData();

      expect(formData.candidateSpecification).not.toBeNull();
      expect(formData.candidateSpecification?.sbb).toBe('SBB1');
      expect(formData.candidateSpecification?.existing).toBe('Spec1');
      expect(formData.candidateSpecification?.new).toBe('NewSpec1');
    });

    it('should return empty string for new specification if not provided', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = undefined;

      const formData = component.getFormData();

      expect(formData.candidateSpecification?.new).toBe('');
    });
  });

  describe('saveToLocalStorage', () => {
    beforeEach(() => {
      component.environmentRows = [
        { id: 'row_0', sbb: 'SBB1', existingSpecification: 'Spec1', selectedForCandidate: false, newCandidateSpecification: '' },
        { id: 'row_1', sbb: 'SBB2', existingSpecification: 'Spec2', selectedForCandidate: false, newCandidateSpecification: '' },
      ];
      assessmentService.saveInLocalStorage.mockClear();
    });

    it('should call setSbbs with all sbbs from rows', () => {
      component.environmentRows[0].sbb = 'SBB1';
      component.environmentRows[1].sbb = 'SBB2';

      component.saveToLocalStorage();

      expect(assessmentService.setSbbs).toHaveBeenCalledWith(['SBB1', 'SBB2']);
    });

    it('should call setExistingSpecifications with all specs from rows', () => {
      component.environmentRows[0].existingSpecification = 'Spec1';
      component.environmentRows[1].existingSpecification = 'Spec2';

      component.saveToLocalStorage();

      expect(assessmentService.setExistingSpecifications).toHaveBeenCalledWith(['Spec1', 'Spec2']);
    });

    it('should call setNewSpecification with candidate spec', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = 'NewSpec';

      component.saveToLocalStorage();

      expect(assessmentService.setNewSpecification).toHaveBeenCalledWith('NewSpec');
    });

    it('should call saveInLocalStorage', () => {
      component.saveToLocalStorage();

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should handle no selected candidate row', () => {
      component.environmentRows.forEach(r => r.selectedForCandidate = false);

      component.saveToLocalStorage();

      expect(assessmentService.setNewSpecification).toHaveBeenCalledWith('');
    });
  });

  describe('onSend', () => {
    beforeEach(() => {
      component.environmentRows = [
        { id: 'row_0', sbb: 'SBB1', existingSpecification: 'Spec1', selectedForCandidate: true, newCandidateSpecification: 'NewSpec1' },
        { id: 'row_1', sbb: 'SBB2', existingSpecification: 'Spec2', selectedForCandidate: false, newCandidateSpecification: '' },
      ];
      assessmentService.setManual.mockClear();
    });

    it('should set sbbs from all rows', () => {
      component.environmentRows[0].sbb = 'SBB1';
      component.environmentRows[1].sbb = 'SBB2';

      component.onSend();

      expect(assessmentService.setSbbs).toHaveBeenCalledWith(['SBB1', 'SBB2']);
    });

    it('should set existing specifications from all rows', () => {
      component.environmentRows[0].existingSpecification = 'Spec1';
      component.environmentRows[1].existingSpecification = 'Spec2';

      component.onSend();

      expect(assessmentService.setExistingSpecifications).toHaveBeenCalledWith(['Spec1', 'Spec2']);
    });

    it('should set new specification from selected candidate row', () => {
      component.onSend();

      expect(assessmentService.setNewSpecification).toHaveBeenCalledWith('NewSpec1');
    });

    it('should set manual flag to true', () => {
      component.onSend();

      expect(assessmentService.setManual).toHaveBeenCalledWith(true);
    });

    it('should navigate to editor/starting', () => {
      component.onSend();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/starting']);
    });

    it('should handle no selected candidate row gracefully', () => {
      component.environmentRows.forEach(r => r.selectedForCandidate = false);

      expect(() => component.onSend()).toThrow();
    });
  });

  describe('isNextButtonDisabled', () => {
    beforeEach(() => {
      component.environmentRows = [
        { id: 'row_0', sbb: 'SBB1', existingSpecification: 'Spec1', selectedForCandidate: false, newCandidateSpecification: '' },
        { id: 'row_1', sbb: 'SBB2', existingSpecification: 'Spec2', selectedForCandidate: false, newCandidateSpecification: '' },
      ];
    });

    it('should return true if no row is selected', () => {
      component.environmentRows.forEach(r => r.selectedForCandidate = false);

      expect(component.isNextButtonDisabled()).toBe(true);
    });

    it('should return true if selected row has no new specification', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = '';

      expect(component.isNextButtonDisabled()).toBe(true);
    });

    it('should return true if new specification is only whitespace', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = '   ';

      expect(component.isNextButtonDisabled()).toBe(true);
    });

    it('should return true if new specification is undefined', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = undefined;

      expect(component.isNextButtonDisabled()).toBe(true);
    });

    it('should return false if row is selected with valid specification', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = 'Valid Spec';

      expect(component.isNextButtonDisabled()).toBe(false);
    });

    it('should return false if row is selected with specification containing only non-whitespace', () => {
      const row = component.environmentRows[0];
      row.selectedForCandidate = true;
      row.newCandidateSpecification = '  Valid  ';

      expect(component.isNextButtonDisabled()).toBe(false);
    });
  });
});