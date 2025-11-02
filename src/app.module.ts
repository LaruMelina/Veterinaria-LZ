import { Module, Injectable, Controller, Get, Post, Body, Param, NotFoundException, BadRequestException } from '@nestjs/common';

  //
  // --- OWNERS ---
  //
  @Injectable()
  class OwnersService {
    private owners = [
      { id: 1, name: 'Ana López', phone: '123456789' },
      { id: 2, name: 'Carlos Pérez', phone: '987654321' },
      { id: 3, name: 'Lucía Gómez', phone: '456789123' },
      { id: 4, name: 'Tomás Díaz', phone: '741852963' },
    ];

    findAll() {
      return this.owners;
    }

    findById(id: number) {
      const owner = this.owners.find((o) => o.id === id);
      if (!owner) throw new NotFoundException('Dueño no encontrado');
      return owner;
    }
  }

  @Controller('owners')
  class OwnersController {
    constructor(private service: OwnersService) {}

    @Get()
    findAll() {
      return this.service.findAll();
    }

    @Get(':id')
    findById(@Param('id') id: number) {
      return this.service.findById(Number(id));
    }
  }

  //
  // --- PETS ---
  //
  @Injectable()
  class PetsService {
    private pets = [
      { id: 1, ownerId: 1, name: 'Rex', species: 'Perro', age: 5, lastVisit: '2024-12-10', vaccines: ['Rabia', 'Moquillo'] },
      { id: 2, ownerId: 2, name: 'Mishi', species: 'Gato', age: 3, lastVisit: '2025-01-05', vaccines: ['Triple Felina'] },
      { id: 3, ownerId: 3, name: 'Bola', species: 'Hámster', age: 1, lastVisit: '2025-03-15', vaccines: [] },
      { id: 4, ownerId: 4, name: 'Nube', species: 'Conejo', age: 2, lastVisit: '2024-11-20', vaccines: ['Mixomatosis'] },
    ];

    constructor(private ownersService: OwnersService) {}

    findAll() {
      return this.pets;
    }

    findById(id: number) {
      const pet = this.pets.find((p) => p.id === id);
      if (!pet) throw new NotFoundException('Mascota no encontrada');
      return pet;
    }

    findPendingCheckup() {
      const today = new Date();
      return this.pets.filter((p) => {
        const last = new Date(p.lastVisit);
        const diff = (today.getTime() - last.getTime()) / (1000 * 3600 * 24 * 365);
        return diff >= 1;
      });
    }
  }

  @Controller('pets')
  class PetsController {
    constructor(private service: PetsService) {}

    @Get()
    findAll() {
      return this.service.findAll();
    }

    @Get(':id')
    findById(@Param('id') id: number) {
      return this.service.findById(Number(id));
    }

    @Get('pending/checkup')
    pending() {
      return this.service.findPendingCheckup();
    }
  }

  //
  // --- APPOINTMENTS ---
  //
  @Injectable()
  class AppointmentsService {
    private appointments: any[] = [];

    constructor(private petsService: PetsService) {}

    create(appointment: any) {
      const pet = this.petsService.findById(appointment.petId);
      const apptDate = new Date(appointment.date);
      if (apptDate < new Date()) throw new BadRequestException('No se puede agendar en una fecha pasada');
      this.appointments.push({ ...appointment, pet });
      return appointment;
    }

    findAll() {
      return this.appointments;
    }
  }

  @Controller('appointments')
  class AppointmentsController {
    constructor(private service: AppointmentsService) {}

    @Post()
    create(@Body() data: any) {
      return this.service.create(data);
    }

    @Get()
    findAll() {
      return this.service.findAll();
    }
  }

  //
  // --- TREATMENTS ---
  //
  @Injectable()
  class TreatmentsService {
    private treatments: any[] = [];

    constructor(private petsService: PetsService) {}

    create(treatment: any) {
      const pet = this.petsService.findById(treatment.petId);
      if (!pet) throw new NotFoundException('Mascota no encontrada');
      this.treatments.push(treatment);
      return treatment;
    }

    findAll() {
      return this.treatments;
    }

    historyByPet(id: number) {
      const list = this.treatments.filter((t) => t.petId === id);
      return list.length ? list : { message: 'Sin tratamientos registrados' };
    }
  }

  @Controller('treatments')
  class TreatmentsController {
    constructor(private service: TreatmentsService) {}

    @Post()
    create(@Body() data: any) {
      return this.service.create(data);
    }

    @Get()
    findAll() {
      return this.service.findAll();
    }

    @Get('history/:id')
    history(@Param('id') id: number) {
      return this.service.historyByPet(Number(id));
    }
  }

  //
  // --- MAIN APP MODULE ---
  //
  @Module({
    controllers: [OwnersController, PetsController, AppointmentsController, TreatmentsController],
    providers: [OwnersService, PetsService, AppointmentsService, TreatmentsService],
  })
  export class AppModule {}
