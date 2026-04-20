import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { InformationComponent } from './information.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { EuiGrowlService } from '@eui/core';
import { EuiMessageBoxService } from '@eui/components/eui-message-box';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { Assessment, emptyAssessment } from '../../assessment';

describe('InformationComponent', () => {
  let component: InformationComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let router: jest.Mocked<Router>;
  let httpMock: HttpTestingController;
  let euiGrowlService: jest.Mocked<EuiGrowlService>;
  let euiMessageBoxService: jest.Mocked<EuiMessageBoxService>;

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(async () => {
    const mockAssessment: Assessment = {
      ...emptyAssessment,
      rieSbbs: ['SBB1', 'SBB2'],
      rieSpecifications: ['Spec1', 'Spec2'],
      candidateSbbs: ['CSBB1'],
      candidateSpecifications: ['CSpec1'],
    };

    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(() => mockAssessment),
      get: jest.fn(() => mockAssessment),
      getRieName: jest.fn(() => 'Test RIE'),
      getRieDescription: jest.fn(() => 'Test Description'),
      getRieSbbs: jest.fn(() => ['SBB1', 'SBB2']),
      getRieSpecifications: jest.fn(() => ['Spec1', 'Spec2']),
      getCandidateSbbs: jest.fn(() => ['CSBB1']),
      getCandidateSpecifications: jest.fn(() => ['CSpec1']),
      getNewSpecification: jest.fn(() => ''),
      setRieName: jest.fn(),
      setRieDescription: jest.fn(),
      saveInLocalStorage: jest.fn(),
      set: jest.fn(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const euiGrowlServiceMock = {
      growl: jest.fn(),
    };

    const euiMessageBoxServiceMock = {
      openMessageBox: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [InformationComponent, HttpClientTestingModule, ReactiveFormsModule],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: EuiGrowlService, useValue: euiGrowlServiceMock },
        { provide: EuiMessageBoxService, useValue: euiMessageBoxServiceMock },
        FormBuilder,
      ],
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    httpMock = TestBed.inject(HttpTestingController);
    euiGrowlService = TestBed.inject(EuiGrowlService) as jest.Mocked<EuiGrowlService>;
    euiMessageBoxService = TestBed.inject(EuiMessageBoxService) as jest.Mocked<EuiMessageBoxService>;

    component = TestBed.createComponent(InformationComponent).componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('ngOnInit', () => {
    it('should load assessment data and populate tables', () => {
      component.ngOnInit();

      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
      expect(component.dataSource1.length).toBe(2);
      expect(component.isTable1Visible).toBe(true);
    });

    it('should populate dataSource1 with RIE SBBs', () => {
      component.ngOnInit();

      expect(component.dataSource1[0].sbb).toBe('SBB1');
      expect(component.dataSource1[0].specification).toBe('Spec1');
    });

    it('should handle empty candidate sbbs', () => {
      assessmentService.getCandidateSbbs.mockReturnValue([]);
      assessmentService.getCandidateSpecifications.mockReturnValue([]);

      component.ngOnInit();

      expect(component.dataSource2.length).toBe(0);
      expect(component.isTable2Visible).toBe(false);
    });
  });

  describe('onNavigateBack', () => {
    it('should navigate to editor/home', () => {
      component.onNavigateBack();
      expect(router.navigate).toHaveBeenCalledWith(['editor/home']);
    });
  });

  describe('onKeyDownHandler', () => {
    it('should open SBB info popup on Enter key', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      component.onKeyDownHandler(event);

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
    });

    it('should open SBB info popup on Space key', () => {
      const event = new KeyboardEvent('keydown', { key: ' ' });
      component.onKeyDownHandler(event);

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
    });

    it('should not open popup on other keys', () => {
      euiMessageBoxService.openMessageBox.mockClear();
      const event = new KeyboardEvent('keydown', { key: 'A' });
      component.onKeyDownHandler(event);

      expect(euiMessageBoxService.openMessageBox).not.toHaveBeenCalled();
    });
  });

  describe('updateForm', () => {
    it('should update form with assessment data', () => {
      const data: Assessment = {
        ...emptyAssessment,
        rieName: 'Updated Name',
        rieDescription: 'Updated Description',
      };

      component.updateForm(data);

      expect(component.checkoutForm.get('rieName')?.value).toBe('Updated Name');
      expect(component.checkoutForm.get('rieDescription')?.value).toBe('Updated Description');
    });
  });

  describe('onNavigateManual', () => {
    it('should set form values and navigate', () => {
      component.checkoutForm.patchValue({
        rieName: 'Manual Name',
        rieDescription: 'Manual Description',
      });

      component.onNavigateManual();

      expect(assessmentService.setRieName).toHaveBeenCalledWith('Manual Name');
      expect(assessmentService.setRieDescription).toHaveBeenCalledWith('Manual Description');
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/editor/information/manual']);
    });
  });

  describe('onSendForm', () => {
    it('should set form values and navigate to starting', () => {
      component.checkoutForm.patchValue({
        rieName: 'Form Name',
        rieDescription: 'Form Description',
      });

      component.onSendForm();

      expect(assessmentService.setRieName).toHaveBeenCalledWith('Form Name');
      expect(assessmentService.setRieDescription).toHaveBeenCalledWith('Form Description');
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/editor/starting']);
    });
  });

  describe('changeRie', () => {
    it('should handle file upload event', () => {
      const file = new File(['<xml></xml>'], 'test.xml', { type: 'text/xml' });
      const event = { target: { files: [file] } };

      // Just verify the method can be called without errors
      expect(() => component.changeRie(event)).not.toThrow();
    });
  });

  describe('changeCandidate', () => {
    it('should handle candidate file upload event', () => {
      const file = new File(['<xml></xml>'], 'test.xml', { type: 'text/xml' });
      const event = { target: { files: [file] } };

      // Just verify the method can be called without errors
      expect(() => component.changeCandidate(event)).not.toThrow();
    });
  });

  describe('checkDifferentNew', () => {
    it('should return null if specification matches new specification', () => {
      assessmentService.getNewSpecification.mockReturnValue('MatchSpec');

      const result = component.checkDifferentNew('MatchSpec');

      expect(result).toBeNull();
    });

    it('should return specification if it does not match', () => {
      assessmentService.getNewSpecification.mockReturnValue('DifferentSpec');

      const result = component.checkDifferentNew('OtherSpec');

      expect(result).toBe('OtherSpec');
    });
  });

  describe('checkDifferentOld', () => {
    it('should return specification if it matches new specification', () => {
      assessmentService.getNewSpecification.mockReturnValue('MatchSpec');

      const result = component.checkDifferentOld('MatchSpec');

      expect(result).toBe('MatchSpec');
    });

    it('should return null if specification does not match', () => {
      assessmentService.getNewSpecification.mockReturnValue('DifferentSpec');

      const result = component.checkDifferentOld('OtherSpec');

      expect(result).toBeNull();
    });
  });

  describe('popUpSBBInfo', () => {
    it('should open message box with SBB information', () => {
      component.popUpSBBInfo();

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.title).toBe('Solution Building Block (SBB)');
    });
  });

  describe('uploadPreviousAssesment', () => {
    it('should import assessment successfully', (done) => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        rieName: 'Imported RIE',
        rieDescription: 'Imported Description',
      };

      const file = new File([JSON.stringify(mockAssessment)], 'assessment.json', { type: 'application/json' });
      const event = { target: { files: [file] } };

      component.uploadPreviousAssesment(event);

      setTimeout(() => {
        expect(assessmentService.set).toHaveBeenCalledWith(mockAssessment);
        expect(euiGrowlService.growl).toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['/editor/criteria']);
        done();
      }, 100);
    });

    it('should show error on invalid JSON', (done) => {
      const file = new File(['invalid json'], 'assessment.json', { type: 'application/json' });
      const event = { target: { files: [file] } };

      component.uploadPreviousAssesment(event);

      setTimeout(() => {
        expect(euiGrowlService.growl).toHaveBeenCalled();
        done();
      }, 100);
    });
  });

  describe('getDiferentSpecification', () => {
    it('should return specification not in RIE list', () => {
      const rieSpecs = ['Spec1', 'Spec2'];
      const candidateSpecs = ['Spec1', 'Spec3'];

      const result = (component as any).getDiferentSpecification(rieSpecs, candidateSpecs);

      expect(result).toBe('Spec3');
    });

    it('should return undefined if all candidate specs are in RIE', () => {
      const rieSpecs = ['Spec1', 'Spec2'];
      const candidateSpecs = ['Spec1', 'Spec2'];

      const result = (component as any).getDiferentSpecification(rieSpecs, candidateSpecs);

      expect(result).toBeUndefined();
    });
  });
});