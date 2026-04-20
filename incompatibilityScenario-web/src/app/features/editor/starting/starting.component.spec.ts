import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { StartingComponent } from './starting.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { EuiMessageBoxService } from '@eui/components/eui-message-box';
import { EuiDialogService } from '@eui/components/eui-dialog';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { Assessment, emptyAssessment } from '../../assessment';

describe('StartingComponent', () => {
  let component: StartingComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let router: jest.Mocked<Router>;
  let euiMessageBoxService: jest.Mocked<EuiMessageBoxService>;
  let euiDialogService: jest.Mocked<EuiDialogService>;

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(async () => {
    const mockAssessment: Assessment = {
      ...emptyAssessment,
      newSpecification: 'NewSpec',
      assessmentDescription: 'Test Assessment',
      name: 'Test Name',
      organisation: 'Test Org',
      email: 'test@example.com',
    };

    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(),
      get: jest.fn(() => mockAssessment),
      getNewSpecification: jest.fn(() => 'NewSpec'),
      setNewSpecification: jest.fn(),
      setAssessmentDescription: jest.fn(),
      setName: jest.fn(),
      setOrganization: jest.fn(),
      setEmail: jest.fn(),
      saveInLocalStorage: jest.fn(),
      getManual: jest.fn(() => false),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const euiMessageBoxServiceMock = {
      openMessageBox: jest.fn(),
    };

    const euiDialogServiceMock = {
      openDialog: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [StartingComponent, ReactiveFormsModule],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: EuiMessageBoxService, useValue: euiMessageBoxServiceMock },
        { provide: EuiDialogService, useValue: euiDialogServiceMock },
        FormBuilder,
      ],
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    euiMessageBoxService = TestBed.inject(EuiMessageBoxService) as jest.Mocked<EuiMessageBoxService>;
    euiDialogService = TestBed.inject(EuiDialogService) as jest.Mocked<EuiDialogService>;

    component = TestBed.createComponent(StartingComponent).componentInstance;
  });

  describe('ngOnInit', () => {
    it('should load assessment from local storage', () => {
      component.ngOnInit();

      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
    });

    it('should update form if newSpecification exists', () => {
      assessmentService.getNewSpecification.mockReturnValue('NewSpec');

      component.ngOnInit();

      expect(component.checkoutForm.get('newCandidateSpecification')?.value).toBe('NewSpec');
    });

    it('should navigate to home if no newSpecification', () => {
      assessmentService.getNewSpecification.mockReturnValue(null);

      component.ngOnInit();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/home']);
    });
  });

  describe('goBack', () => {
    it('should navigate to manual information if manual mode', () => {
      assessmentService.getManual.mockReturnValue(true);

      component.goBack();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/information/manual']);
    });

    it('should navigate to information if not manual mode', () => {
      assessmentService.getManual.mockReturnValue(false);

      component.goBack();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/information']);
    });
  });

  describe('popUpLostViewsInfo', () => {
    it('should open message box with views information', () => {
      component.popUpLostViewsInfo();

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.title).toBe('Interoperabilities Information');
    });
  });

  describe('openWithService', () => {
    it('should open dialog with interoperabilities information', () => {
      component.openWithService();

      expect(euiDialogService.openDialog).toHaveBeenCalled();
      const config = euiDialogService.openDialog.mock.calls[0][0];
      expect(config.title).toBe('Interoperabilities Information');
    });
  });

  describe('popUpInterDimensionsInfo', () => {
    it('should open message box with dimensions information', () => {
      component.popUpInterDimensionsInfo();

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.title).toBe('Interoperability Dimensions Information');
    });
  });

  describe('setData', () => {
    beforeEach(() => {
      component.checkoutForm.patchValue({
        newCandidateSpecification: 'Updated Spec',
        assessmentDescription: 'Updated Description',
        name: 'Updated Name',
        organisation: 'Updated Org',
        email: 'updated@example.com',
        interoperability: 'views',
      });
    });

    it('should set assessment data and navigate to selectViews', () => {
      component.setData();

      expect(assessmentService.setNewSpecification).toHaveBeenCalled();
      expect(assessmentService.setAssessmentDescription).toHaveBeenCalled();
      expect(assessmentService.setName).toHaveBeenCalled();
      expect(assessmentService.setOrganization).toHaveBeenCalled();
      expect(assessmentService.setEmail).toHaveBeenCalled();
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(
        ['/editor/selectViews'],
        { queryParams: { manual: true } }
      );
    });

    it('should navigate to selectDimensions when interoperability is dimensions', () => {
      component.checkoutForm.patchValue({ interoperability: 'dimensions' });

      component.setData();

      expect(router.navigate).toHaveBeenCalledWith(
        ['/editor/selectDimensions'],
        { queryParams: { manual: true } }
      );
    });
  });

  describe('updateForm', () => {
    it('should update form with assessment data', () => {
      const data: Assessment = {
        ...emptyAssessment,
        newSpecification: 'Form Spec',
        assessmentDescription: 'Form Description',
        name: 'Form Name',
        organisation: 'Form Org',
        email: 'form@example.com',
      };

      component.updateForm(data);

      expect(component.checkoutForm.get('newCandidateSpecification')?.value).toBe('Form Spec');
      expect(component.checkoutForm.get('assessmentDescription')?.value).toBe('Form Description');
      expect(component.checkoutForm.get('name')?.value).toBe('Form Name');
      expect(component.checkoutForm.get('organisation')?.value).toBe('Form Org');
      expect(component.checkoutForm.get('email')?.value).toBe('form@example.com');
    });
  });

  describe('checkoutForm', () => {
    it('should initialize with correct validators', () => {
      const form = component.checkoutForm;

      expect(form.get('newCandidateSpecification')?.disabled).toBe(true);
      expect(form.get('assessmentDescription')?.hasError('required')).toBe(true);
    });

    it('should be valid when all required fields are filled correctly', () => {
      component.checkoutForm.patchValue({
        assessmentDescription: 'Valid Description',
        email: 'valid@example.com',
      });

      expect(component.checkoutForm.valid).toBe(true);
    });

    it('should be invalid when assessmentDescription is missing', () => {
      component.checkoutForm.patchValue({
        assessmentDescription: '',
        email: 'valid@example.com',
      });

      expect(component.checkoutForm.valid).toBe(false);
    });

    it('should be invalid when email format is incorrect', () => {
      component.checkoutForm.patchValue({
        assessmentDescription: 'Valid Description',
        email: 'invalid-email',
      });

      expect(component.checkoutForm.valid).toBe(false);
    });
  });
});