import { TestBed } from '@angular/core/testing';
import { Interoperability } from '@shared/storage/interoperabilities';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { AssessmentService } from '../../assessment.service';
import { Assessment, emptyAssessment } from '../../assessment';
import { Result } from '../result';
import { Criteria } from '../criteria';

describe('AssessmentService', () => {
  let service: AssessmentService;

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssessmentService],
    });
    service = TestBed.inject(AssessmentService);
    
    // Clear session storage before each test
    sessionStorage.clear();
    // Create a fresh service instance for each test
    service = new AssessmentService();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  describe('get and set', () => {
    it('should return current assessment', () => {
      const assessment = service.get();
      expect(assessment).toBeDefined();
    });

    it('should set new assessment', () => {
      const newAssessment: Assessment = { ...emptyAssessment, rieName: 'New RIE' };
      service.set(newAssessment);

      expect(service.get().rieName).toBe('New RIE');
    });
  });

  describe('Manual mode', () => {
    it('should get manual flag', () => {
      const isManual = service.getManual();
      expect(typeof isManual).toBe('boolean');
    });

    it('should set manual flag', () => {
      service.setManual(true);
      expect(service.getManual()).toBe(true);

      service.setManual(false);
      expect(service.getManual()).toBe(false);
    });
  });

  describe('Dimensions and Views length', () => {
    it('should return dimensions length', () => {
      const length = service.getDimensionsLengthFromCurrentAssessment();
      expect(length).toBe(0);
    });

    it('should return views length', () => {
      const length = service.getViewsLengthFromCurrentAssessment();
      expect(length).toBe(0);
    });
  });

  describe('Specifications and SBBs', () => {
    it('should get new specification', () => {
      const spec = service.getNewSpecification();
      expect(spec).toBe('');
    });

    it('should set new specification', () => {
      service.setNewSpecification('New Spec');
      expect(service.getNewSpecification()).toBe('New Spec');
    });

    it('should get RIE specifications', () => {
      const specs = service.getRieSpecifications();
      expect(Array.isArray(specs)).toBe(true);
    });

    it('should set existing specifications', () => {
      service.setExistingSpecifications(['Spec1', 'Spec2']);
      expect(service.getRieSpecifications()).toEqual(['Spec1', 'Spec2']);
    });

    it('should get RIE SBBs', () => {
      const sbbs = service.getRieSbbs();
      expect(Array.isArray(sbbs)).toBe(true);
    });

    it('should set SBBs', () => {
      service.setSbbs(['SBB1', 'SBB2']);
      expect(service.getRieSbbs()).toEqual(['SBB1', 'SBB2']);
    });

    it('should get candidate SBBs', () => {
      const sbbs = service.getCandidateSbbs();
      expect(Array.isArray(sbbs)).toBe(true);
    });

    it('should get candidate specifications', () => {
      const specs = service.getCandidateSpecifications();
      expect(Array.isArray(specs)).toBe(true);
    });
  });

  describe('Interoperabilities', () => {
    it('should get active interoperabilities (views)', () => {
      const views = service.getActiveInteroperabilities();
      expect(Array.isArray(views)).toBe(true);
    });

    it('should set interoperabilities', () => {
      const mockView: Interoperability = {
        id: '1',
        name: 'Test View',
        shortDescription: 'Short',
        description: 'Description',
        checked: true,
        questions: [],
      };

      service.setInteroperabilities([mockView]);
      expect(service.getActiveInteroperabilities()).toEqual([mockView]);
    });

    it('should get active dimensions', () => {
      const dimensions = service.getActiveDimensions();
      expect(Array.isArray(dimensions)).toBe(true);
    });

    it('should set dimensions', () => {
      const mockDimension: Interoperability = {
        id: '1',
        name: 'Test Dimension',
        shortDescription: 'Short',
        description: 'Description',
        checked: true,
        questions: [],
      };

      service.setDimensions([mockDimension]);
      expect(service.getActiveDimensions()).toEqual([mockDimension]);
    });
  });

  describe('RIE Information', () => {
    it('should get RIE name', () => {
      const name = service.getRieName();
      expect(typeof name).toBe('string');
    });

    it('should set RIE name', () => {
      service.setRieName('Test RIE');
      expect(service.getRieName()).toBe('Test RIE');
    });

    it('should get RIE description', () => {
      const description = service.getRieDescription();
      expect(typeof description).toBe('string');
    });

    it('should set RIE description', () => {
      service.setRieDescription('Test Description');
      expect(service.getRieDescription()).toBe('Test Description');
    });
  });

  describe('Assessment Description and Details', () => {
    it('should get assessment description', () => {
      const description = service.getDescription();
      expect(description).toBe('');
    });

    it('should set assessment description', () => {
      service.setAssessmentDescription('Assessment Desc');
      expect(service.getDescription()).toBe('Assessment Desc');
    });

    it('should set name', () => {
      service.setName('Test Name');
      expect(service.get().name).toBe('Test Name');
    });

    it('should set organization', () => {
      service.setOrganization('Test Org');
      expect(service.get().organisation).toBe('Test Org');
    });

    it('should set email', () => {
      service.setEmail('test@example.com');
      expect(service.get().email).toBe('test@example.com');
    });
  });

  describe('Results and Criteria', () => {
    it('should get result list', () => {
      const results = service.getResultList();
      expect(Array.isArray(results)).toBe(true);
    });

    it('should set result list', () => {
      const mockResults: Result[] = [];
      service.setResultList(mockResults);
      expect(service.getResultList()).toEqual(mockResults);
    });

    it('should get criteria list', () => {
      const criteria = service.getCriteriaList();
      expect(Array.isArray(criteria)).toBe(true);
    });

    it('should set criteria list', () => {
      const mockCriteria: Criteria[] = [];
      service.setCriteriaList(mockCriteria);
      expect(service.getCriteriaList()).toEqual(mockCriteria);
    });

    it('should get global result', () => {
      const result = service.getGlobalResult();
      expect(typeof result).toBe('string');
    });

    it('should set global result', () => {
      service.setGlobalResult('95%');
      expect(service.getGlobalResult()).toBe('95%');
    });
  });

  describe('getIsViews', () => {
    it('should return true if views exist', () => {
      const mockView: Interoperability = {
        id: '1',
        name: 'Test View',
        shortDescription: 'Short',
        description: 'Description',
        checked: true,
        questions: [],
      };

      service.setInteroperabilities([mockView]);
      expect(service.getIsViews()).toBe(true);
    });

    it('should return false if no views exist', () => {
      service.setInteroperabilities([]);
      expect(service.getIsViews()).toBe(false);
    });
  });

  describe('reset', () => {
    it('should reset current assessment to empty', () => {
      service.setRieName('Test RIE');
      service.setManual(true);
      expect(service.getRieName()).toBe('Test RIE');
      expect(service.getManual()).toBe(true);
      
      service.reset();

      expect(service.getRieName()).toBe(emptyAssessment.rieName);
      expect(service.getManual()).toBe(emptyAssessment.manual);
    });
  });

  describe('Local Storage - Current Assessment', () => {
    it('should save assessment in local storage', () => {
      service.setRieName('Test RIE');
      service.saveInLocalStorage();

      const stored = sessionStorage.getItem('assessment');
      expect(stored).toBeDefined();
      expect(JSON.parse(stored!).rieName).toBe('Test RIE');
    });

    it('should not overwrite if assessment already exists', () => {
      service.setRieName('First RIE');
      sessionStorage.setItem('assessment', JSON.stringify({ ...emptyAssessment, rieName: 'Stored RIE' }));

      service.getFromLocalStorage();
      expect(service.getRieName()).toBe('First RIE');
    });

    it('should remove assessment from local storage', () => {
      service.saveInLocalStorage();
      expect(sessionStorage.getItem('assessment')).not.toBeNull();

      service.removeFromLocalStorage();
      expect(sessionStorage.getItem('assessment')).toBeNull();
    });
  });

  describe('Result by Category', () => {
    it('should get result by category', () => {
      const mockResult: Result = { interoperabilityName: 'View1', resultString: 'Good', resultValue: 100 } as Result;
      service.setResultList([mockResult]);

      const result = service.getResultByCategory('View1');
      expect(result).toEqual(mockResult);
    });

    it('should return undefined if category not found', () => {
      const result = service.getResultByCategory('NonExistent');
      expect(result).toBeUndefined();
    });

    it('should set result by category', () => {
      const mockResult: Result = { interoperabilityName: 'View1', resultString: 'Good', resultValue: 100 } as Result;
      service.setResultList([mockResult]);

      const updatedResult: Result = { interoperabilityName: 'View1', resultString: 'Excellent', resultValue: 150 } as Result;
      service.setResultByCategory(updatedResult);

      const result = service.getResultByCategory('View1');
      expect(result?.resultString).toBe('Excellent');
    });
  });

  describe('Second Assessment', () => {
    it('should get second assessment', () => {
      const assessment = service.getSecondAssessment();
      expect(assessment).toBeDefined();
    });

    it('should set second assessment', () => {
      const newAssessment: Assessment = { ...emptyAssessment, rieName: 'Second RIE' };
      service.setSecondAssessment(newAssessment);

      expect(service.getSecondAssessment().rieName).toBe('Second RIE');
    });

    it('should reset second assessment', () => {
      service.setSecondAssessment({ ...emptyAssessment, rieName: 'First RIE' });
      expect(service.getSecondAssessment().rieName).toBe('First RIE');
      
      service.resetSecondAssessment();

      expect(service.getSecondAssessment().rieName).toBe(emptyAssessment.rieName);
    });

    it('should get dimensions length from second assessment', () => {
      const length = service.getDimensionsLengthFromSecondAssessment();
      expect(typeof length).toBe('number');
      expect(length).toBeGreaterThanOrEqual(0);
    });

    it('should get views length from second assessment', () => {
      const length = service.getViewsLengthFromSecondAssessment();
      expect(length).toBe(0);
    });

    it('should get new specification from second assessment', () => {
      const spec = service.getSecondAssessmentNewSpecification();
      expect(typeof spec).toBe('string');
    });

    it('should get result list from second assessment', () => {
      const results = service.getResultListFromSecondAssessment();
      expect(Array.isArray(results)).toBe(true);
    });

    it('should set result list in second assessment', () => {
      const mockResults: Result[] = [];
      service.setSecondAssessmentResultList(mockResults);
      expect(service.getResultListFromSecondAssessment()).toEqual(mockResults);
    });

    it('should get global result from second assessment', () => {
      const result = service.getSecondAssessment().globalResult;
      expect(typeof result).toBe('string');
    });

    it('should set global result in second assessment', () => {
      service.setSecondAssessmentGlobalResult('95%');
      expect(service.getSecondAssessment().globalResult).toBe('95%');
    });

    it('should get result by category from second assessment', () => {
      const mockResult: Result = { interoperabilityName: 'View1', resultString: 'Good', resultValue: 100 } as Result;
      service.setSecondAssessmentResultList([mockResult]);

      const result = service.getResultByCategoryFromSecondAssessment('View1');
      expect(result).toEqual(mockResult);
    });

    it('should set result by category in second assessment', () => {
      const mockResult: Result = { interoperabilityName: 'View1', resultString: 'Good', resultValue: 100 } as Result;
      service.setSecondAssessmentResultList([mockResult]);

      const updatedResult: Result = { interoperabilityName: 'View1', resultString: 'Excellent', resultValue: 150 } as Result;
      service.setResultByCategoryInSecondAssessment(updatedResult);

      const result = service.getResultByCategoryFromSecondAssessment('View1');
      expect(result?.resultString).toBe('Excellent');
    });
  });

  describe('Local Storage - Second Assessment', () => {
    it('should save second assessment in local storage', () => {
      const testAssessment: Assessment = { ...emptyAssessment, rieName: 'Second RIE' };
      service.setSecondAssessment(testAssessment);
      service.saveSecondAssessmentInLocalStorage();

      const stored = sessionStorage.getItem('assessment2');
      expect(stored).toBeDefined();
      expect(JSON.parse(stored!).rieName).toBe('Second RIE');
    });

    it('should get second assessment from local storage', () => {
      const testAssessment: Assessment = { ...emptyAssessment, rieName: 'Stored Second RIE' };
      sessionStorage.setItem('assessment2', JSON.stringify(testAssessment));

      const retrieved = service.getSecondAssessmentFromLocalStorage();
      expect(retrieved?.rieName).toBe('Stored Second RIE');
    });

    it('should return null if second assessment not in local storage', () => {
      sessionStorage.removeItem('assessment2');

      const retrieved = service.getSecondAssessmentFromLocalStorage();
      expect(retrieved).toBeNull();
    });

    it('should remove second assessment from local storage', () => {
      service.saveSecondAssessmentInLocalStorage();
      expect(sessionStorage.getItem('assessment2')).not.toBeNull();

      service.removeSecondAssessmentFromLocalStorage();
      expect(sessionStorage.getItem('assessment2')).toBeNull();
    });
  });
});